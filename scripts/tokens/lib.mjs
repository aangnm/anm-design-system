// Shared helpers for the token source in tokens/ (W3C Design Tokens Format,
// DTCG 2025.10). Used by the transform, the formatter/validator and the Figma
// push generator.
//
// Layout: tokens/manifest.json lists every collection and, for each mode, the
// file that holds that mode's values. A collection is what Figma calls a
// variable collection; a mode is one of its columns (Dark Mode, Compact …).
// Text styles and elevation styles are composite tokens in tokens/styles/.
//
// Aliases ("{color.charcoal.900}") resolve the way Figma resolves them: inside
// the referencing collection's own mode, and in every other collection's
// FIRST (default) mode.

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

export const root = join(dirname(fileURLToPath(import.meta.url)), '../..')
export const tokensDir = join(root, 'tokens')

export function readJson(rel) {
  return JSON.parse(readFileSync(join(tokensDir, rel), 'utf-8'))
}

export function loadManifest() {
  return readJson('manifest.json')
}

const isToken = (node) => node && typeof node === 'object' && '$value' in node

/** Walks a DTCG tree and returns [{ path: ['color','red','50'], token }] in file order. */
export function flatten(tree, path = []) {
  const out = []
  for (const [key, node] of Object.entries(tree)) {
    if (key.startsWith('$')) continue
    if (isToken(node)) out.push({ path: [...path, key], token: node })
    else if (node && typeof node === 'object') out.push(...flatten(node, [...path, key]))
  }
  return out
}

/** Loads every collection: { name, hidden, modes: [modeName], tokens: Map(name -> { type, description, scopes, valuesByMode }) } */
export function loadCollections(manifest = loadManifest()) {
  return manifest.collections.map((c) => {
    const modes = c.modes.map((m) => m.name)
    const file = Object.fromEntries(c.modes.map((m) => [m.name, m.file]))
    const tokens = new Map()
    modes.forEach((mode, i) => {
      for (const { path, token } of flatten(readJson(file[mode]))) {
        const name = path.join('/')
        if (i === 0) {
          tokens.set(name, {
            type: token.$type,
            description: token.$description ?? '',
            scopes: token.$extensions?.['com.figma']?.scopes ?? [],
            valuesByMode: {},
          })
        }
        const t = tokens.get(name)
        if (!t) throw new Error(`${file[mode]}: "${name}" is not in the collection's first mode (${file[modes[0]]}). Every mode file must list the same tokens.`)
        t.valuesByMode[mode] = token.$value
      }
    })
    for (const [name, t] of tokens) {
      for (const mode of modes) {
        if (!(mode in t.valuesByMode)) throw new Error(`${file[mode]}: "${name}" is missing (it is in ${file[modes[0]]}).`)
      }
    }
    return { name: c.name, hidden: !!c.hidden, modes, files: file, tokens }
  })
}

export const aliasOf = (v) => (typeof v === 'string' && /^\{[^}]+\}$/.test(v) ? v.slice(1, -1).split('.').join('/') : null)

/** Resolves a value (following aliases) for `mode` of `collection`. Returns the final raw DTCG value. */
export function makeResolver(collections) {
  const owner = new Map()
  for (const c of collections) for (const name of c.tokens.keys()) {
    if (owner.has(name)) throw new Error(`"${name}" is defined in both ${owner.get(name).name} and ${c.name}.`)
    owner.set(name, c)
  }
  function resolve(value, collection, mode, seen = []) {
    const target = aliasOf(value)
    if (!target) return value
    if (seen.includes(target)) throw new Error(`Alias loop: ${[...seen, target].join(' -> ')}`)
    const c = owner.get(target)
    if (!c) throw new Error(`Alias {${target.replace(/\//g, '.')}} points at no token.`)
    const m = c === collection ? mode : c.modes[0]
    return resolve(c.tokens.get(target).valuesByMode[m], c, m, [...seen, target])
  }
  return { resolve, owner }
}

// ---------------------------------------------------------------- values
const hex2 = (n) => Math.round(n).toString(16).padStart(2, '0')

/** DTCG colour object -> "#rrggbb" or "#rrggbbaa". */
export function colorToHex(c) {
  if (typeof c === 'string') return c
  const base = c.hex ?? '#' + c.components.map((x) => hex2(x * 255)).join('')
  const a = c.alpha ?? 1
  return a < 1 ? base + hex2(a * 255) : base
}

/** "#rrggbb[aa]" -> DTCG colour object. */
export function hexToColor(hex) {
  const h = hex.replace('#', '')
  const comps = [0, 2, 4].map((i) => Math.round((parseInt(h.slice(i, i + 2), 16) / 255) * 10000) / 10000)
  const out = { colorSpace: 'srgb', components: comps }
  if (h.length === 8) out.alpha = Math.round((parseInt(h.slice(6, 8), 16) / 255) * 1000) / 1000
  out.hex = '#' + h.slice(0, 6)
  return out
}

/** DTCG value -> the plain value code uses: hex for colours, numbers for dimensions/durations. */
export function plain(type, v) {
  switch (type) {
    case 'color': return colorToHex(v)
    case 'dimension':
    case 'duration': return v.value
    case 'cubicBezier': return `cubic-bezier(${v.join(', ')})`
    default: return v
  }
}

// ---------------------------------------------------------------- formatting
// One token per line, so every change is a one-line diff. Groups nest with
// two-space indentation; key order inside a token is fixed.
const TOKEN_KEYS = ['$type', '$value', '$description', '$extensions']
const inline = (v) => JSON.stringify(v).replace(/":/g, '": ').replace(/,"/g, ', "').replace(/,\{/g, ', {').replace(/,(-?\d|\[)/g, ', $1')

export function serialize(tree, indent = 0) {
  const pad = '  '.repeat(indent + 1)
  const lines = Object.entries(tree).map(([k, node]) => {
    if (isToken(node)) {
      const ordered = Object.fromEntries(TOKEN_KEYS.filter((key) => key in node).map((key) => [key, node[key]]))
      return `${pad}${JSON.stringify(k)}: ${inline(ordered)}`
    }
    if (node && typeof node === 'object' && !Array.isArray(node)) return `${pad}${JSON.stringify(k)}: ${serialize(node, indent + 1)}`
    return `${pad}${JSON.stringify(k)}: ${JSON.stringify(node)}`
  })
  return `{\n${lines.join(',\n')}\n${'  '.repeat(indent)}}`
}

export function writeTokens(rel, tree) {
  writeFileSync(join(tokensDir, rel), serialize(tree) + '\n')
}

/** Builds a nested DTCG tree from [{ path, token }]. */
export function unflatten(entries) {
  const tree = {}
  for (const { path, token } of entries) {
    let node = tree
    for (const seg of path.slice(0, -1)) node = node[seg] ??= {}
    node[path[path.length - 1]] = token
  }
  return tree
}

// ---------------------------------------------------------------- resolved view
/**
 * Every collection except hidden ones (Primitives), with each token resolved
 * to a plain value per mode — the shape the transform, the Foundations pages
 * and the docs build read:
 *   { collections: { Themes: { modes, variables: [{ name, type, description, valuesByMode }] } },
 *     textStyles: [{ role, fontSize, lineHeight }], effectStyles: [{ name, effects }] }
 */
export function loadResolved(manifest = loadManifest()) {
  const all = loadCollections(manifest)
  const { resolve, owner } = makeResolver(all)
  const collections = {}
  for (const c of all) {
    if (c.hidden) continue
    collections[c.name] = {
      modes: c.modes,
      variables: [...c.tokens].map(([name, t]) => ({
        name,
        type: t.type,
        ...(t.description ? { description: t.description } : {}),
        valuesByMode: Object.fromEntries(c.modes.map((m) => [m, plain(t.type, resolve(t.valuesByMode[m], c, m))])),
      })),
    }
  }

  // Text styles: one role per typography group (Body Default …), in file order.
  // A role carries size and line height; weight stays a separate class.
  const textStyles = []
  for (const { path, token } of flatten(readJson(manifest.styles.typography))) {
    const role = token.$extensions?.['com.figma']?.styleName?.split('/')[0] ?? path[1]
    if (textStyles.some((t) => t.role === role)) continue
    for (const key of ['fontSize', 'lineHeight']) {
      const a = aliasOf(token.$value[key])
      if (!a || !owner.has(a)) throw new Error(`${manifest.styles.typography}: ${path.join('.')} ${key} must alias a Typography token.`)
    }
    textStyles.push({ role, fontSize: aliasOf(token.$value.fontSize), lineHeight: aliasOf(token.$value.lineHeight) })
  }

  const effectStyles = flatten(readJson(manifest.styles.elevation)).map(({ path, token }) => ({
    name: path.join('/'),
    effects: token.$value.map((l) => {
      const colorVar = aliasOf(l.color)
      if (colorVar && !owner.has(colorVar)) throw new Error(`${path.join('.')}: colour alias {${l.color}} points at no token.`)
      return { type: 'DROP_SHADOW', offsetX: l.offsetX.value, offsetY: l.offsetY.value, radius: l.blur.value, spread: l.spread.value, ...(colorVar ? { colorVar } : { color: colorToHex(l.color) }) }
    }),
  }))

  return { collections, textStyles, effectStyles }
}
