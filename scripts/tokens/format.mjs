#!/usr/bin/env node
// Validates every token file listed in tokens/manifest.json and rewrites it in
// the canonical layout (one token per line, fixed key order).
//
//   node scripts/tokens/format.mjs           # validate + rewrite
//   node scripts/tokens/format.mjs --check   # validate; exit 1 if a file is not canonical
//
// Validation covers what has broken before or would break silently:
// unknown $type, malformed values for a type, aliases that point nowhere or
// at a token of another type, mode files that disagree on which tokens exist,
// and unknown Figma scopes.

import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { aliasOf, flatten, loadCollections, loadManifest, makeResolver, readJson, serialize, tokensDir } from './lib.mjs'

const check = process.argv.includes('--check')
const manifest = loadManifest()
const errors = []

const SCOPES = new Set(['ALL_SCOPES', 'TEXT_CONTENT', 'CORNER_RADIUS', 'WIDTH_HEIGHT', 'GAP', 'ALL_FILLS', 'FRAME_FILL', 'SHAPE_FILL', 'TEXT_FILL', 'STROKE_COLOR', 'STROKE_FLOAT', 'EFFECT_FLOAT', 'EFFECT_COLOR', 'OPACITY', 'FONT_FAMILY', 'FONT_STYLE', 'FONT_WEIGHT', 'FONT_SIZE', 'LINE_HEIGHT', 'LETTER_SPACING', 'PARAGRAPH_SPACING', 'PARAGRAPH_INDENT'])
const isNum = (n) => typeof n === 'number' && Number.isFinite(n)
const unit = (v, units) => v && isNum(v.value) && units.includes(v.unit)

const VALID = {
  color: (v) => v && v.colorSpace === 'srgb' && Array.isArray(v.components) && v.components.length === 3 && v.components.every((c) => c >= 0 && c <= 1) && (v.alpha === undefined || (v.alpha >= 0 && v.alpha <= 1)) && /^#[0-9a-f]{6}$/.test(v.hex ?? '#000000'),
  dimension: (v) => unit(v, ['px', 'rem']),
  duration: (v) => unit(v, ['ms', 's']),
  number: isNum,
  fontWeight: (v) => isNum(v) && v >= 1 && v <= 1000,
  fontFamily: (v) => typeof v === 'string' || (Array.isArray(v) && v.every((s) => typeof s === 'string')),
  cubicBezier: (v) => Array.isArray(v) && v.length === 4 && v.every(isNum) && v[0] >= 0 && v[0] <= 1 && v[2] >= 0 && v[2] <= 1,
}

// Colour objects carry both components and hex; they must agree.
function colorAgrees(v) {
  const hex = '#' + v.components.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('')
  return !v.hex || v.hex === hex
}

let collections
try {
  collections = loadCollections(manifest)
} catch (e) {
  console.error(e.message)
  process.exit(1)
}
const { resolve, owner } = makeResolver(collections)

for (const c of collections) {
  for (const [name, t] of c.tokens) {
    if (!VALID[t.type]) { errors.push(`${c.name}: ${name} has unknown $type "${t.type}"`); continue }
    for (const s of t.scopes) if (!SCOPES.has(s)) errors.push(`${c.name}: ${name} has unknown Figma scope "${s}"`)
    for (const mode of c.modes) {
      const v = t.valuesByMode[mode]
      const target = aliasOf(v)
      const where = `${c.files[mode]}: ${name}`
      if (target) {
        const tc = owner.get(target)
        if (!tc) { errors.push(`${where} aliases {${target.replace(/\//g, '.')}}, which does not exist`); continue }
        if (tc.tokens.get(target).type !== t.type) errors.push(`${where} is ${t.type} but aliases ${target} (${tc.tokens.get(target).type})`)
        try { resolve(v, c, mode) } catch (e) { errors.push(`${where}: ${e.message}`) }
      } else if (!VALID[t.type](v)) {
        errors.push(`${where} has an invalid ${t.type} value: ${JSON.stringify(v)}`)
      } else if (t.type === 'color' && !colorAgrees(v)) {
        errors.push(`${where}: components and hex disagree (${JSON.stringify(v)})`)
      }
    }
  }
}

// Descriptions and Figma scopes live in a collection's first mode file only,
// so later mode files are plain values and cannot disagree with it.
for (const c of manifest.collections) {
  for (const m of c.modes.slice(1)) {
    for (const { path, token } of flatten(readJson(m.file))) {
      if ('$description' in token || '$extensions' in token) errors.push(`${m.file}: ${path.join('.')} has $description or $extensions; keep those in ${c.modes[0].file}`)
    }
  }
}

// Styles: every alias must resolve to a token of the right kind.
const want = { fontFamily: 'fontFamily', fontSize: 'dimension', fontWeight: 'fontWeight', lineHeight: 'dimension' }
for (const { path, token } of flatten(readJson(manifest.styles.typography))) {
  if (token.$type !== 'typography') errors.push(`typography ${path.join('.')}: $type must be "typography"`)
  for (const [key, type] of Object.entries(want)) {
    const a = aliasOf(token.$value?.[key])
    const t = a && owner.get(a)?.tokens.get(a)
    if (!t) errors.push(`typography ${path.join('.')}: ${key} must alias an existing token`)
    else if (t.type !== type) errors.push(`typography ${path.join('.')}: ${key} aliases a ${t.type}, expected ${type}`)
  }
  if (!token.$extensions?.['com.figma']?.styleName) errors.push(`typography ${path.join('.')}: missing $extensions.com.figma.styleName`)
}
for (const { path, token } of flatten(readJson(manifest.styles.elevation))) {
  if (token.$type !== 'shadow' || !Array.isArray(token.$value)) { errors.push(`elevation ${path.join('.')}: must be a shadow with a list of layers`); continue }
  token.$value.forEach((l, i) => {
    for (const k of ['offsetX', 'offsetY', 'blur', 'spread']) if (!VALID.dimension(l[k])) errors.push(`elevation ${path.join('.')} layer ${i + 1}: ${k} is not a px dimension`)
    const a = aliasOf(l.color)
    if (a ? owner.get(a)?.tokens.get(a)?.type !== 'color' : !VALID.color(l.color)) errors.push(`elevation ${path.join('.')} layer ${i + 1}: color must be a colour or alias one`)
  })
}

if (errors.length) {
  console.error(`${errors.length} token error${errors.length > 1 ? 's' : ''}:\n  ` + errors.join('\n  '))
  process.exit(1)
}

// Canonical layout.
const files = [...manifest.collections.flatMap((c) => c.modes.map((m) => m.file)), ...Object.values(manifest.styles)]
const off = []
for (const rel of files) {
  const path = join(tokensDir, rel)
  const text = readFileSync(path, 'utf-8')
  const canonical = serialize(JSON.parse(text)) + '\n'
  if (text !== canonical) {
    off.push(rel)
    if (!check) writeFileSync(path, canonical)
  }
}
const count = collections.reduce((n, c) => n + c.tokens.size, 0)
if (check && off.length) {
  console.error(`Not in canonical layout (run npm run tokens):\n  ${off.join('\n  ')}`)
  process.exit(1)
}
console.log(`${count} tokens in ${collections.length} collections valid${off.length ? `; reformatted ${off.join(', ')}` : ''}`)
