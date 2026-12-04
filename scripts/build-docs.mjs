#!/usr/bin/env node
// Builds the documentation data that Storybook and agents read. Deterministic,
// no network, runs before every Storybook build (npm run docs:build).
//
//   src/docs/component-api.json  every exported component: import line, own
//                                props (name, type, required, description) read
//                                from its TypeScript `<Name>Props` interface,
//                                and the HTML element it extends, if any
//   src/docs/token-usage.json    every colour / spacing / text / shadow token →
//                                the components whose source uses it
//   public/components/<Name>.md  one Markdown page per component — import,
//                                props, design notes, links — served next to
//                                Storybook so "Copy for AI" and agents can fetch it
//   public/llms.txt              the whole system in one file, linking each .md
//   public/llms-full.txt         the same, with every component page inlined, so
//                                an agent can load everything in one fetch
//
// Each page splits the Figma description into "When to use" (its "Use it when
// —" and "Try instead —" paragraphs) and the design notes, and adds the
// Keyboard & accessibility table from src/docs/keyboard.json.
//
// The content is portable on purpose: the same Markdown can feed a future
// Next.js / MDX docs site.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import ts from 'typescript'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(root, p), 'utf-8')
const notes = JSON.parse(read('src/docs/figma-notes.json')).notes
const keyboard = JSON.parse(read('src/docs/keyboard.json'))

// "Use it when — …" / "Try instead — …" paragraphs, and the rest of the notes.
export function splitNote(description) {
  const paras = description.split(/\n{2,}/)
  const lead = paras[0]
  const use = paras.find((p) => p.startsWith('Use it when — '))
  const alt = paras.find((p) => p.startsWith('Try instead — '))
  const rest = paras.slice(1).filter((p) => p !== use && p !== alt).join('\n\n').trim()
  return { lead, use: use?.replace('Use it when — ', ''), alt: alt?.replace('Try instead — ', ''), rest }
}
const exportJson = JSON.parse(read('src/tokens/tokens.json'))
// The name lives here and in package.json only (the system will be renamed).
const PKG = JSON.parse(read('package.json')).name
const NAME = 'anm design system'
const REPO = 'https://github.com/aangnm/anm-design-system'
const SB = 'https://aangnm.github.io/anm-design-system/'
const FIGMA = 'https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id='

// ---------------------------------------------------------------- components
const componentDirs = readdirSync(join(root, 'src/components')).filter((d) => existsSync(join(root, 'src/components', d, 'index.ts')))

function jsDoc(node) {
  const docs = ts.getJSDocCommentsAndTags(node).filter(ts.isJSDoc)
  return docs.map((d) => (typeof d.comment === 'string' ? d.comment : ts.getTextOfJSDocComment(d.comment) ?? '')).join(' ').replace(/\s+/g, ' ').trim()
}

function parseDir(dir) {
  const files = readdirSync(join(root, 'src/components', dir)).filter((f) => /\.tsx?$/.test(f) && !/stories|index\.ts$/.test(f))
  const exportsText = read(`src/components/${dir}/index.ts`)
  const exported = new Set([...exportsText.matchAll(/\b([A-Z]\w*)\b/g)].map((m) => m[1]))
  const comps = []
  for (const f of files) {
    const src = read(`src/components/${dir}/${f}`)
    const sf = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    const interfaces = {}
    const components = []
    // cva() variants: `variant` / `size` / … become props with their options
    // and default, since VariantProps<typeof x> hides them from the interface.
    const cvaVariants = {}
    const visit = (n) => {
      if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer && ts.isCallExpression(n.initializer) && n.initializer.expression.getText(sf) === 'cva') {
        const cfg = n.initializer.arguments[1]
        if (cfg && ts.isObjectLiteralExpression(cfg)) {
          const prop = (o, k) => o.properties.find((p) => ts.isPropertyAssignment(p) && p.name.getText(sf) === k)?.initializer
          const variants = prop(cfg, 'variants'); const defaults = prop(cfg, 'defaultVariants')
          if (variants && ts.isObjectLiteralExpression(variants)) {
            cvaVariants[n.name.text] = variants.properties.filter(ts.isPropertyAssignment).map((v) => {
              const opts = ts.isObjectLiteralExpression(v.initializer) ? v.initializer.properties.map((o) => o.name.getText(sf).replace(/^'|'$/g, '')) : []
              const def = defaults && ts.isObjectLiteralExpression(defaults) ? prop(defaults, v.name.getText(sf))?.getText(sf) : undefined
              const isBool = opts.length && opts.every((o) => o === 'true' || o === 'false')
              return { name: v.name.getText(sf), type: isBool ? 'boolean' : opts.map((o) => `'${o}'`).join(' | '), required: false, description: def ? `Default ${def}.` : '' }
            })
          }
        }
      }
      ts.forEachChild(n, visit)
    }
    visit(sf)
    sf.forEachChild((n) => {
      if (ts.isInterfaceDeclaration(n) && /Props$/.test(n.name.text)) {
        const ext = (n.heritageClauses ?? []).flatMap((h) => h.types.map((t) => t.getText(sf)))
        const fromCva = ext.flatMap((e) => cvaVariants[e.match(/VariantProps<typeof (\w+)>/)?.[1] ?? ''] ?? [])
        const props = fromCva.concat(n.members.filter(ts.isPropertySignature).map((m) => ({
          name: m.name.getText(sf).replace(/^'|'$/g, ''),
          type: m.type ? m.type.getText(sf).replace(/\s+/g, ' ') : 'unknown',
          required: !m.questionToken,
          description: jsDoc(m),
        })))
        const seen = new Set()
        interfaces[n.name.text] = { props: props.filter((p) => !seen.has(p.name) && seen.add(p.name)), extends: ext.filter((e) => !/^VariantProps</.test(e)) }
      }
      const isExported = (n.modifiers ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
      if (isExported && ts.isFunctionDeclaration(n) && n.name && /^[A-Z]/.test(n.name.text)) components.push(n.name.text)
      if (isExported && ts.isVariableStatement(n))
        for (const d of n.declarationList.declarations) if (ts.isIdentifier(d.name) && /^[A-Z]/.test(d.name.text) && d.initializer && /forwardRef|memo|\(/.test(d.initializer.getText(sf).slice(0, 40)) && !/^[A-Z_]+$/.test(d.name.text)) components.push(d.name.text)
    })
    for (const name of components) {
      if (!exported.has(name)) continue
      const iface = interfaces[`${name}Props`]
      comps.push({
        name,
        dir,
        file: `src/components/${dir}/${f}`,
        import: `import { ${name} } from '${PKG}'`,
        extends: iface?.extends ?? [],
        props: iface?.props ?? [],
      })
    }
  }
  return comps
}

const api = componentDirs.flatMap(parseDir).sort((a, b) => a.name.localeCompare(b.name))
const apiByName = Object.fromEntries(api.map((c) => [c.name, c]))
writeFileSync(join(root, 'src/docs/component-api.json'), JSON.stringify(api, null, 2) + '\n')

// ---------------------------------------------------------------- token usage
// Which component uses which token: scan each component's source for the
// Tailwind utilities and CSS variables the generated theme defines.
const themeTokens = exportJson.collections.Themes.variables.map((v) => v.name.replace(/\//g, '-'))
const usage = {}
for (const dir of componentDirs) {
  const src = readdirSync(join(root, 'src/components', dir))
    .filter((f) => /\.tsx?$/.test(f) && !/stories/.test(f))
    .map((f) => read(`src/components/${dir}/${f}`))
    .join('\n')
  for (const t of themeTokens) {
    const re = new RegExp(`(?:[a-z-]+-|var\\(--)${t.replace(/[-/]/g, '[-/]')}(?![\\w-])`)
    if (re.test(src)) (usage[t] ||= []).push(dir)
  }
}
writeFileSync(join(root, 'src/docs/token-usage.json'), JSON.stringify(usage, null, 2) + '\n')

// ---------------------------------------------------------------- markdown
const slug = (s) => s.replace(/\s+/g, '-').toLowerCase()
function storyPath(c) {
  const story = readdirSync(join(root, 'src/components', c.dir)).find((f) => /stories\.tsx$/.test(f))
  if (!story) return null
  const title = read(`src/components/${c.dir}/${story}`).match(/title:\s*'([^']+)'/)?.[1]
  return title ? `${SB}?path=/docs/${title.split('/').map(slug).join('-').replace(/&/g, '').replace(/-+/g, '-')}--docs` : null
}
const esc = (s) => s.replace(/\|/g, '\\|')
mkdirSync(join(root, 'public/components'), { recursive: true })
for (const f of readdirSync(join(root, 'public/components'))) rmSync(join(root, 'public/components', f))
const pages = {}
for (const c of api) {
  const n = notes[c.name]
  const parts = n ? splitNote(n.description) : null
  const lines = [`# ${c.name}`, '']
  if (parts) lines.push(`> ${parts.lead}`, '')
  if (parts?.use || parts?.alt) {
    lines.push('## When to use', '')
    if (parts.use) lines.push(`**Use it when** ${parts.use}`, '')
    if (parts.alt) lines.push(`**Try instead:** ${parts.alt}`, '')
  }
  lines.push('## Import', '', '```tsx', c.import, '```', '', `Styles, once per app: \`@import '${PKG}/theme.css';\` after \`@import 'tailwindcss';\` in the app's CSS (Tailwind v4), or \`import '${PKG}/styles.css'\` without Tailwind. See USING.md.`, '')
  if (c.props.length) {
    lines.push('## Props', '', '| Prop | Type | Required | Description |', '|---|---|---|---|')
    for (const p of c.props) lines.push(`| \`${p.name}\` | \`${esc(p.type)}\` | ${p.required ? 'yes' : 'no'} | ${esc(p.description)} |`)
    lines.push('')
  }
  if (c.extends.length) lines.push(`Also accepts every attribute of \`${c.extends.join('`, `')}\` (spread onto the root element).`, '')
  const kb = keyboard[c.name]
  if (kb) {
    lines.push('## Keyboard & accessibility', '')
    if (kb.keys.length) {
      lines.push('| Key | Does |', '|---|---|')
      for (const [k, d] of kb.keys) lines.push(`| ${esc(k)} | ${esc(d)} |`)
      lines.push('')
    } else lines.push('No keyboard input of its own.', '')
    lines.push(kb.a11y, '')
  }
  if (parts?.rest) lines.push('## Design notes (from Figma)', '', parts.rest, '')
  lines.push('## Links', '')
  const sb = storyPath(c)
  if (sb) lines.push(`- Storybook: ${sb}`)
  if (n) lines.push(`- Figma: ${FIGMA}${n.nodeId.replace(':', '-')} (${n.figma}, ${n.page} page)`)
  lines.push(`- Source: https://github.com/aangnm/anm-design-system/blob/main/${c.file}`, '')
  writeFileSync(join(root, 'public/components', `${c.name}.md`), lines.join('\n'))
  pages[c.name] = lines.join('\n')
}

// ---------------------------------------------------------------- llms.txt
const startHere = read('src/docs/StartHere.mdx').replace(/^import \{ Meta \} from .*\n/m, '').replace(/<Meta [^>]*\/>\n/, '').replace(/^# Start here\n+/m, '').trim()
const byPage = {}
for (const c of api) (byPage[notes[c.name]?.page ?? 'Other'] ||= []).push(c)
const llms = [
  `# ${NAME}`,
  '',
  `> A design system for building products in Figma or in code, by hand or with AI agents, with a dedicated set for analytics dashboards. Package: ${PKG}. Tokens live in the repository as W3C DTCG JSON and are pushed to Figma; each component below links to its full page (import, props, design notes).`,
  '',
  startHere,
  '',
  '## Components',
  '',
]
for (const page of Object.keys(byPage).sort()) {
  llms.push(`### ${page}`, '')
  for (const c of byPage[page]) {
    const lead = notes[c.name] ? splitNote(notes[c.name].description).lead : ''
    llms.push(`- [${c.name}](${SB}components/${c.name}.md): ${lead}`)
  }
  llms.push('')
}
llms.push('## Everything in one file', '', `- [llms-full.txt](${SB}llms-full.txt): this file with every component page inlined.`, '')
llms.push('## Using it in a project', '', `- [USING.md](${SB}USING.md): install, set up, rules and how to report gaps. It also ships in the package at node_modules/${PKG}/dist/docs/USING.md.`, '')
writeFileSync(join(root, 'public/llms.txt'), llms.join('\n'))

// llms-full.txt: the same introduction, then every component page in full.
const full = llms.slice(0, llms.indexOf('## Components'))
full.push('## Components', '')
for (const page of Object.keys(byPage).sort()) {
  full.push(`# ${page}`, '')
  for (const c of byPage[page]) full.push(pages[c.name].replace(/^# /, '## ').replace(/^## (?!#)/gm, (m, off) => (off === 0 ? m : '### ')), '')
}
writeFileSync(join(root, 'public/llms-full.txt'), full.join('\n'))

const missingKeys = api.filter((c) => !keyboard[c.name]).map((c) => c.name)
if (missingKeys.length) console.warn(`docs: no keyboard entry for ${missingKeys.join(', ')}`)
console.log(`docs: ${api.length} components, ${Object.keys(usage).length} tokens with usage, ${api.length} Markdown pages, llms.txt, llms-full.txt`)

// ---------------------------------------------------------------- USING.md
// The project guide (src/docs/USING.md) with the name and links filled in.
// It is published on the site and, with llms*.txt and components/, copied
// into dist/docs by the library build so it ships in the package.
const using = read('src/docs/USING.md').replaceAll('{{PKG}}', PKG).replaceAll('{{NAME}}', NAME).replaceAll('{{SITE}}', SB).replaceAll('{{REPO}}', REPO)
if (/\{\{\w+\}\}/.test(using)) throw new Error('src/docs/USING.md has an unknown {{placeholder}}')
writeFileSync(join(root, 'public/USING.md'), using)
