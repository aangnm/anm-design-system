import { useState } from 'react'
import { Controls, Description, Markdown, Primary, Source, Stories, Subtitle, Title, useOf } from '@storybook/addon-docs/blocks'
import figmaNotes from '../src/docs/figma-notes.json'
import componentApi from '../src/docs/component-api.json'
import keyboardJson from '../src/docs/keyboard.json'

// Every component's docs page: the generated Storybook blocks plus the design
// rationale from Figma (the component description with its "Why —" notes),
// so a person or an agent reading the docs gets why a component looks the way
// it does, not only its props. Notes come from src/docs/figma-notes.json,
// pulled by scripts/figma/pull-notes.js.

type Note = { figma: string; nodeId: string; page: string; description: string }
const notes = figmaNotes.notes as Record<string, Note>
const FIGMA = 'https://www.figma.com/design/OSexn3GQ7oIOo7X2sGVlSb/anm-Design-System?node-id='

type Keys = { keys: [string, string][]; a11y: string }
const keyboard = keyboardJson as unknown as Record<string, Keys>
const SB = 'https://aangnm.github.io/anm-design-system/'

// The Figma description, split the way scripts/build-docs.mjs splits it:
// "Use it when —" and "Try instead —" become When to use; the rest stays as
// design notes.
function splitNote(description: string) {
  const paras = description.split(/\n{2,}/)
  const use = paras.find((p) => p.startsWith('Use it when — '))
  const alt = paras.find((p) => p.startsWith('Try instead — '))
  const rest = paras.filter((p) => p !== use && p !== alt).join("\n\n")
  return { use: use?.replace('Use it when — ', ''), alt: alt?.replace('Try instead — ', ''), rest }
}

const apiNames = new Set((componentApi as { name: string }[]).map((c) => c.name))

// The React export a docs page is about: the meta's component, else its title.
function exportName(component: unknown, title: string): string | undefined {
  const c = component as { displayName?: string; name?: string; render?: { name?: string } } | undefined
  for (const key of [c?.displayName, c?.name, c?.render?.name]) if (key && (notes[key] || apiNames.has(key))) return key
  const last = (title.split('/').pop() ?? '').replace(/\s+/g, '')
  if (notes[last] || apiNames.has(last)) return last
  return Object.entries(notes).find(([, n]) => n.figma === title.split('/').pop())?.[0]
}

// Copy page: the component's generated Markdown page (when to use, import,
// props, keyboard, design notes, links; scripts/build-docs.mjs) to paste into
// any assistant. Copy prompt: a ready instruction that points an agent at that
// page and the system rules, for when you want the agent to fetch them itself.
function AiActions({ name }: { name: string }) {
  const [state, setState] = useState<'idle' | 'page' | 'prompt' | 'error'>('idle')
  const url = `./components/${name}.md`
  const prompt = `Build this with the ${name} component from @anm/design-system. Before writing code, read ${SB}components/${name}.md (when to use it, props, keyboard, design notes) and follow the rules in ${SB}llms.txt: token classes only, focus-visible:focus-ring for focus, en-US copy, and no new colours or sizes.`
  const copy = async (what: 'page' | 'prompt') => {
    try {
      const text = what === 'page' ? await (await fetch(url)).text() : prompt
      await navigator.clipboard.writeText(text)
      setState(what)
    } catch {
      setState('error')
    }
    setTimeout(() => setState('idle'), 2000)
  }
  const btn: React.CSSProperties = { font: 'inherit', fontSize: 13, padding: '6px 12px', borderRadius: 6, border: '1px solid #4A5463', background: '#1B1E24', color: '#F1ECE3', cursor: 'pointer' }
  return (
    <div style={{ display: 'flex', gap: 8, margin: '16px 0 24px' }}>
      <button type="button" style={btn} onClick={() => copy('page')}>
        {state === 'page' ? 'Copied' : 'Copy page'}
      </button>
      <button type="button" style={btn} onClick={() => copy('prompt')}>
        {state === 'prompt' ? 'Copied' : 'Copy prompt'}
      </button>
      <a href={url} target="_blank" rel="noreferrer" style={{ ...btn, textDecoration: 'none' }}>
        View as Markdown
      </a>
      <span aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
        {state === 'page' ? 'Page copied' : state === 'prompt' ? 'Prompt copied' : state === 'error' ? 'Copy failed' : ''}
      </span>
    </div>
  )
}

// "Why — …" paragraphs become a bold lead-in, so the rationale is scannable.
function toMarkdown(text: string) {
  return text
    .split(/\n{2,}/)
    .map((p) => p.replace(/^([A-Z][\w ·/'’]{1,40}?) — /, '**$1** — '))
    .join('\n\n')
}

export function DocsPage() {
  const meta = useOf('meta')
  const name = exportName(meta.preparedMeta.component, meta.preparedMeta.title)
  const note = name ? notes[name] : undefined
  const parts = note ? splitNote(note.description) : undefined
  const kb = name ? keyboard[name] : undefined
  return (
    <>
      <Title />
      <Subtitle />
      <Description />
      {parts?.use || parts?.alt ? (
        <>
          <h2 id="when-to-use">When to use</h2>
          <Markdown>{[parts.use ? `**Use it when** ${parts.use}` : '', parts.alt ? `**Try instead:** ${parts.alt}` : ''].filter(Boolean).join('\n\n')}</Markdown>
        </>
      ) : null}
      {name && apiNames.has(name) ? (
        <>
          <Source language="tsx" dark code={`import { ${name} } from '@anm/design-system'`} />
          <AiActions name={name} />
        </>
      ) : null}
      <Primary />
      <Controls />
      {kb ? (
        <>
          <h2 id="keyboard">Keyboard &amp; accessibility</h2>
          {kb.keys.length ? (
            <table>
              <thead>
                <tr><th>Key</th><th>Does</th></tr>
              </thead>
              <tbody>
                {kb.keys.map(([k, d]) => (
                  <tr key={k}><td><kbd>{k}</kbd></td><td>{d}</td></tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No keyboard input of its own.</p>
          )}
          <p>{kb.a11y}</p>
        </>
      ) : null}
      {note && parts?.rest ? (
        <>
          <h2 id="design-notes">Design notes</h2>
          <Markdown>{toMarkdown(parts.rest)}</Markdown>
          <p>
            <a href={FIGMA + note.nodeId.replace(':', '-')} target="_blank" rel="noreferrer">
              {note.figma} in Figma
            </a>{' '}
            · {note.page} page
          </p>
        </>
      ) : null}
      <Stories />
    </>
  )
}
