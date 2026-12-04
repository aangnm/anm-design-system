#!/usr/bin/env node
// Builds the scripts that sync the Figma library FROM the repo token source.
// The repo is the source of truth; Figma is a consumer that is kept in step.
//
//   npm run tokens:figma            # writes build/figma/*.js
//
// Each file is a Figma Plugin API script, small enough for one `use_figma`
// call (the Figma MCP plugin, from a Claude Code session). Run them in order:
//   1-primitives.js   then   2-*.js (one per collection)   then   3-styles.js
// Every script starts with `const DRY_RUN = true`: it changes nothing and
// returns the list of differences between Figma and the repo. Flip it to
// false to apply them. A dry run that returns no changes means Figma is in
// sync, so the same scripts double as a drift check.
//
// What a script does, by name, never by node id:
// - creates missing collections, modes and variables; updates values,
//   aliases, descriptions, scopes and code syntax;
// - reports Figma variables the repo no longer has (never deletes them);
// - styles: creates or updates text styles (bound to the Typography
//   variables) and effect styles (shadow colours bound to shadow/*).
//
// Figma units differ from code units in two places, both handled here:
// opacity is a percent in Figma (0.7 → 70), and font weights are style
// names ("Semi Bold"), not numbers.

import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { aliasOf, colorToHex, flatten, loadCollections, loadManifest, readJson, root } from './lib.mjs'

const manifest = loadManifest()
const collections = loadCollections(manifest)
const outDir = join(root, 'build/figma')
rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })

const WEIGHT_STYLE = { 100: 'Thin', 200: 'Extra Light', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semi Bold', 700: 'Bold', 800: 'Extra Bold', 900: 'Black' }
const FIGMA_TYPE = { color: 'COLOR', fontFamily: 'STRING', fontWeight: 'STRING', cubicBezier: 'STRING' }

/** CSS custom property a token compiles to (mirrors transform.mjs naming). */
function codeSyntax(collection, name) {
  if (collection.hidden) return null
  const css = name.replace(/\//g, '-')
  if (name.startsWith('spacing/')) return `var(--${css}px)`
  if (collection.name === 'Icon') return `var(--${css}-{size})`
  return `var(--${css})`
}

/** DTCG value -> what Figma stores. Aliases become { alias: 'color/charcoal/900' }. */
function figmaValue(t, name, v) {
  const a = aliasOf(v)
  if (a) return { alias: a }
  switch (t.type) {
    // Colour as "#rrggbb", or ["#rrggbb", alpha] so alpha keeps full precision.
    case 'color': {
      const hex = colorToHex({ ...v, alpha: 1 })
      return (v.alpha ?? 1) < 1 ? [hex, v.alpha] : hex
    }
    case 'dimension':
    case 'duration': return v.value
    case 'fontWeight': return WEIGHT_STYLE[v]
    case 'fontFamily': return Array.isArray(v) ? v[0] : v
    case 'cubicBezier': return `cubic-bezier(${v.join(', ')})`
    case 'number': return name.startsWith('opacity/') ? Math.round(v * 1000) / 10 : v
    default: return v
  }
}

function collectionData(c) {
  return {
    name: c.name,
    hidden: c.hidden,
    modes: c.modes,
    // Compact on purpose (the script must fit one use_figma call): empty
    // fields are left out and colours travel as hex.
    vars: [...c.tokens].map(([name, t]) => {
      const v = { name, type: FIGMA_TYPE[t.type] ?? 'FLOAT', values: c.modes.map((m) => figmaValue(t, name, t.valuesByMode[m])) }
      if (t.description) v.description = t.description
      if (t.scopes.length) v.scopes = t.scopes
      const code = codeSyntax(c, name)
      if (code) v.code = code
      return v
    }),
  }
}

// The runtime part, executed inside Figma. Kept as a string so this file has
// no build step. It receives DATA and DRY_RUN.
// Figma hands descriptions back HTML-escaped ("&lt;", "&#39;"), so compare
// them unescaped.
const UNESCAPE = String.raw`const unescape = (t) => (t || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')`

const RUNTIME = String.raw`
${UNESCAPE}
const rgba = (x) => { const [h, a] = Array.isArray(x) ? x : [x, 1]; return { r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255, a } }
const near = (a, b) => Math.abs(a - b) < 0.0005
const sameColor = (x, y) => x && y && near(x.r, y.r) && near(x.g, y.g) && near(x.b, y.b) && near(x.a ?? 1, y.a ?? 1)

function same(byName, type, cur, want) {
  if (want && want.alias) return cur && cur.type === 'VARIABLE_ALIAS' && byName.get(want.alias) && cur.id === byName.get(want.alias).id
  if (cur && cur.type === 'VARIABLE_ALIAS') return false
  if (type === 'COLOR') return sameColor(cur, rgba(want))
  if (type === 'FLOAT') return typeof cur === 'number' && near(cur, want)
  return cur === want
}

async function pass(APPLY) {
const changes = []
const all = await figma.variables.getLocalVariablesAsync()
const byName = new Map(all.map((v) => [v.name, v]))
const cols = await figma.variables.getLocalVariableCollectionsAsync()

for (const C of DATA.collections) {
  let col = cols.find((c) => c.name === C.name)
  if (!col) {
    changes.push('create collection ' + C.name)
    if (!APPLY) { for (const v of C.vars) changes.push('create ' + C.name + ' / ' + v.name); continue }
    col = figma.variables.createVariableCollection(C.name)
    col.renameMode(col.modes[0].modeId, C.modes[0])
  }
  if (APPLY && col.hiddenFromPublishing !== C.hidden) col.hiddenFromPublishing = C.hidden
  const modeIds = C.modes.map((m) => {
    const found = col.modes.find((x) => x.name === m)
    if (found) return found.modeId
    changes.push('add mode ' + C.name + ' / ' + m)
    return !APPLY ? null : col.addMode(m)
  })
  const extraModes = col.modes.filter((x) => !C.modes.includes(x.name)).map((x) => x.name)
  if (extraModes.length) changes.push('Figma-only modes in ' + C.name + ' (left alone): ' + extraModes.join(', '))

  for (const V of C.vars) {
    V.scopes = V.scopes || []
    V.code = V.code || null
    let v = byName.get(V.name)
    if (v && v.variableCollectionId !== col.id) { changes.push('SKIPPED ' + V.name + ': it lives in another Figma collection'); continue }
    if (v && v.resolvedType !== V.type) { changes.push('SKIPPED ' + V.name + ': Figma type ' + v.resolvedType + ', repo type ' + V.type + ' (delete it in Figma, then re-run)'); continue }
    if (!v) {
      changes.push('create ' + V.name)
      if (!APPLY) continue
      v = figma.variables.createVariable(V.name, col, V.type)
      byName.set(V.name, v)
    }
    if (unescape(v.description) !== (V.description || '')) { changes.push('description ' + V.name); if (APPLY) v.description = V.description || '' }
    if (JSON.stringify([...v.scopes].sort()) !== JSON.stringify([...V.scopes].sort())) { changes.push('scopes ' + V.name + ': ' + v.scopes.join(',') + ' -> ' + V.scopes.join(',')); if (APPLY) v.scopes = V.scopes }
    const curCode = v.codeSyntax && v.codeSyntax.WEB
    if ((curCode || null) !== V.code) {
      changes.push('code syntax ' + V.name + ': ' + (curCode || '-') + ' -> ' + (V.code || '-'))
      if (APPLY) { if (V.code) v.setVariableCodeSyntax('WEB', V.code); else v.removeVariableCodeSyntax('WEB') }
    }
    V.values.forEach((want, i) => {
      const modeId = modeIds[i]
      const cur = modeId ? v.valuesByMode[modeId] : undefined
      if (same(byName, V.type, cur, want)) return
      const show = (x) => x && x.alias ? '{' + x.alias + '}' : x && x.type === 'VARIABLE_ALIAS' ? '{' + (all.find((a) => a.id === x.id) || {}).name + '}' : JSON.stringify(x)
      changes.push('value ' + V.name + ' [' + C.modes[i] + ']: ' + show(cur) + ' -> ' + show(want))
      if (!APPLY) return
      if (want && want.alias) {
        const target = byName.get(want.alias)
        if (!target) { changes.push('  ERROR alias target missing: ' + want.alias); return }
        v.setValueForMode(modeId, figma.variables.createVariableAlias(target))
      } else v.setValueForMode(modeId, V.type === 'COLOR' ? rgba(want) : want)
    })
  }
  const repoNames = new Set(C.vars.map((v) => v.name))
  const orphans = all.filter((v) => v.variableCollectionId === col.id && !repoNames.has(v.name)).map((v) => v.name)
  if (orphans.length) changes.push('In Figma but not in the repo (left alone): ' + orphans.join(', '))
}
return changes
}

`

const STYLES_RUNTIME = String.raw`
${UNESCAPE}
async function pass(APPLY) {
const changes = []
const vars = await figma.variables.getLocalVariablesAsync()
const byName = new Map(vars.map((v) => [v.name, v]))
const need = (n) => { const v = byName.get(n); if (!v) throw new Error('Variable ' + n + ' is missing in Figma: run the variable scripts first.'); return v }

const textStyles = await figma.getLocalTextStylesAsync()
for (const T of DATA.text) {
  let s = textStyles.find((x) => x.name === T.name)
  const bound = s ? Object.fromEntries(Object.entries(s.boundVariables || {}).map(([k, b]) => [k, (vars.find((v) => v.id === b.id) || {}).name])) : {}
  const diff = !s || ['fontFamily', 'fontSize', 'fontStyle', 'lineHeight'].some((k) => bound[k] !== T[k]) || unescape(s.description) !== T.description
  if (!diff) continue
  changes.push((s ? 'update' : 'create') + ' text style ' + T.name)
  if (!APPLY) continue
  const family = need(T.fontFamily).valuesByMode[Object.keys(need(T.fontFamily).valuesByMode)[0]]
  const style = need(T.fontStyle).valuesByMode[Object.keys(need(T.fontStyle).valuesByMode)[0]]
  await figma.loadFontAsync({ family, style })
  if (!s) s = figma.createTextStyle()
  s.name = T.name
  s.description = T.description
  s.fontName = { family, style }
  s.letterSpacing = { unit: 'PIXELS', value: T.letterSpacing }
  s.setBoundVariable('fontFamily', need(T.fontFamily))
  s.setBoundVariable('fontStyle', need(T.fontStyle))
  s.setBoundVariable('fontSize', need(T.fontSize))
  s.setBoundVariable('lineHeight', need(T.lineHeight))
}

const effectStyles = await figma.getLocalEffectStylesAsync()
for (const E of DATA.effects) {
  let s = effectStyles.find((x) => x.name === E.name)
  const cur = s ? s.effects.map((e) => [e.radius, e.offset.x, e.offset.y, e.spread, e.boundVariables && e.boundVariables.color ? (vars.find((v) => v.id === e.boundVariables.color.id) || {}).name : null]) : null
  const want = E.layers.map((l) => [l.blur, l.x, l.y, l.spread, l.colorVar])
  if (cur && JSON.stringify(cur) === JSON.stringify(want)) continue
  changes.push((s ? 'update' : 'create') + ' effect style ' + E.name)
  if (!APPLY) continue
  if (!s) { s = figma.createEffectStyle(); s.name = E.name }
  s.effects = E.layers.map((l) => {
    const base = { type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.1 }, offset: { x: l.x, y: l.y }, radius: l.blur, spread: l.spread, visible: true, blendMode: 'NORMAL', showShadowBehindNode: false }
    return l.colorVar ? figma.variables.setBoundVariableForEffect(base, 'color', need(l.colorVar)) : base
  })
}
return changes
}

`

function script(title, data, runtime) {
  return `// ${title}
// Generated by scripts/tokens/figma-push.mjs from tokens/ — do not edit.
// Run as one use_figma call. DRY_RUN = true only reports differences.
const DRY_RUN = true
const DATA = ${JSON.stringify(data)}
${runtime}
const changes = await pass(!DRY_RUN)
// After applying, compare again: anything left is a change Figma refused.
const remaining = DRY_RUN ? [] : await pass(false)
return { dryRun: DRY_RUN, changes: changes.length, list: changes.slice(0, 200), remaining: remaining.length, remainingList: remaining.slice(0, 50) }
`
}

const LIMIT = 48000
const files = []
const primitives = collections.filter((c) => c.hidden)
const rest = collections.filter((c) => !c.hidden)
const emit = (file, title, data, runtime) => {
  const text = script(title, data, runtime)
  if (text.length > LIMIT) throw new Error(`${file} is ${text.length} chars, over the ${LIMIT} use_figma limit: split it.`)
  writeFileSync(join(outDir, file), text)
  files.push(`${file} (${Math.round(text.length / 1000)} KB)`)
}
primitives.forEach((c) => emit(`1-${c.name.toLowerCase()}.js`, `Figma variables: ${c.name}`, { collections: [collectionData(c)] }, RUNTIME))
// Pack the other collections into as few scripts as fit.
let batch = []
let n = 0
const flush = () => {
  if (!batch.length) return
  emit(`2-variables-${++n}.js`, `Figma variables: ${batch.map((c) => c.name).join(', ')}`, { collections: batch.map(collectionData) }, RUNTIME)
  batch = []
}
for (const c of rest) {
  const trial = script('', { collections: [...batch, c].map(collectionData) }, RUNTIME)
  if (trial.length > LIMIT) flush()
  batch.push(c)
}
flush()

const text = flatten(readJson(manifest.styles.typography)).map(({ token }) => ({
  name: token.$extensions['com.figma'].styleName,
  description: token.$description ?? '',
  fontFamily: aliasOf(token.$value.fontFamily),
  fontStyle: aliasOf(token.$value.fontWeight),
  fontSize: aliasOf(token.$value.fontSize),
  lineHeight: aliasOf(token.$value.lineHeight),
  letterSpacing: token.$value.letterSpacing?.value ?? 0,
}))
const effects = flatten(readJson(manifest.styles.elevation)).map(({ path, token }) => ({
  name: path.join('/'),
  layers: token.$value.map((l) => ({ x: l.offsetX.value, y: l.offsetY.value, blur: l.blur.value, spread: l.spread.value, colorVar: aliasOf(l.color) })),
}))
emit('3-styles.js', 'Figma text and effect styles', { text, effects }, STYLES_RUNTIME)

console.log(`Wrote build/figma/:\n  ${files.join('\n  ')}\nRun each in order with use_figma (DRY_RUN = true first).`)
