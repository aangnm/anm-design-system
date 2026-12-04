#!/usr/bin/env node
// Token lint: every visual value in component code must come from a token.
// Fails on Tailwind classes that bypass the token layer, which typecheck,
// build and tests all pass happily:
//
//   raw-text-size    text-sm, text-base …   Tailwind's own type scale. Use a
//                                           role: text-body-default, text-title-small …
//   bare-spacing     p-4, gap-2, h-8 …      Tailwind's 0.25rem multiplier scale.
//                                           Use the px tokens: p-16px, gap-8px, h-32px,
//                                           or a density token: h-control-md, p-container-md.
//   palette-colour   bg-red-500, text-white Tailwind's palette. Use a role colour.
//   arbitrary-colour bg-[#fff], [rgb(…)]    A raw colour value.
//   ring             ring-2, ring-blue-…    Focus is focus-visible:focus-ring, never ring-*.
//
// Arbitrary pixel values (w-[220px]) are reported as a count, not failed:
// some are real component dimensions with no token yet.
//
// A deliberate exception is marked on the line before it, or around a block:
//   // lint-tokens-ignore: <rule> — <why>
//   // lint-tokens-ignore-start: <rule> — <why>   …   // lint-tokens-ignore-end
// The reason is required, so every exception is a reviewed decision.
// Only string literals that read like class lists are checked (no capitals,
// no sentence punctuation), so prose that mentions "p-4" is left alone.
//
//   node scripts/lint-tokens.mjs            # check src/
//   node scripts/lint-tokens.mjs --verbose  # also list arbitrary px values

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(import.meta.url), '../..')
const verbose = process.argv.includes('--verbose')

const SPACING_UTILS = 'p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y|w|h|size|min-w|min-h|max-w|max-h|top|left|right|bottom|start|end|inset|inset-x|inset-y|translate-x|translate-y|basis|scroll-m[trblxy]?|scroll-p[trblxy]?|indent'
const PALETTE = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'
const COLOUR_UTILS = 'bg|text|border|border-[xytrblse]|ring|ring-offset|fill|stroke|from|to|via|outline|divide|decoration|accent|caret|shadow|placeholder'

const RULES = [
  ['raw-text-size', new RegExp(`^text-(xs|sm|base|lg|xl|[2-9]xl)(/.*)?$`)],
  ['bare-spacing', new RegExp(`^-?(${SPACING_UTILS})-(?!0$)\\d+(\\.\\d+)?$`)],
  ['palette-colour', new RegExp(`^(${COLOUR_UTILS})-((${PALETTE})-\\d+|white|black)(/.*)?$`)],
  ['arbitrary-colour', /\[(#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(|oklch\()/],
  ['ring', /^ring(-offset)?(-\d+|-[a-z]+.*)?$/],
]
const ARBITRARY_PX = /^-?[a-z-]+-\[-?\d+(\.\d+)?px\]$/

function files(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) return f === 'tokens' ? [] : files(p)
    return /\.tsx?$/.test(f) && !f.endsWith('.d.ts') ? [p] : []
  })
}

/** The utility part of a class: strips variants (md:, hover:, [&>svg]:), ! and the leading - of negatives stays. */
function utility(cls) {
  let depth = 0
  let cut = 0
  for (let i = 0; i < cls.length; i++) {
    const c = cls[i]
    if (c === '[' || c === '(') depth++
    else if (c === ']' || c === ')') depth--
    else if (c === ':' && depth === 0) cut = i + 1
  }
  return cls.slice(cut).replace(/^!|!$/g, '')
}

// tailwind-merge's config lists our own size keys (text-sm means text-text-sm there).
const SKIP_FILES = new Set(['src/lib/utils.ts'])
const looksLikeClasses = (str) => !/[A-Z]|[,.;?!]\s|[.?!]$/.test(str.replace(/\[[^\]]*\]/g, ''))

const problems = []
const arbitrary = new Map()
for (const file of files(join(root, 'src'))) {
  const rel = relative(root, file)
  if (SKIP_FILES.has(rel)) continue
  const lines = readFileSync(file, 'utf-8').split('\n')
  let block = null
  lines.forEach((line, i) => {
    const start = line.match(/lint-tokens-ignore-start:\s*([\w-]+)\s+—\s+\S/)
    if (start) block = start[1]
    if (/lint-tokens-ignore-end/.test(line)) block = null
    const prev = (lines[i - 1] ?? '').match(/lint-tokens-ignore:\s*([\w-]+)\s+—\s+\S/)
    const ignore = prev ? prev[1] : block
    // Class names live in string literals; scan each literal's words.
    for (const m of line.matchAll(/(["'`])((?:\\.|(?!\1).)*)\1/g)) {
      if (!looksLikeClasses(m[2])) continue
      for (const cls of m[2].split(/\s+/)) {
        if (!cls || cls.includes('${')) continue
        const u = utility(cls)
        for (const [rule, re] of RULES) {
          if (!re.test(u)) continue
          if (ignore === rule) continue
          problems.push(`${rel}:${i + 1}  ${rule}  ${cls}`)
        }
        if (ARBITRARY_PX.test(u)) arbitrary.set(u, [...(arbitrary.get(u) ?? []), `${rel}:${i + 1}`])
      }
    }
  })
}

const arbCount = [...arbitrary.values()].reduce((n, l) => n + l.length, 0)
if (verbose) {
  for (const [u, where] of [...arbitrary].sort((a, b) => b[1].length - a[1].length)) console.log(`${String(where.length).padStart(4)}  ${u}`)
}
if (problems.length) {
  const byRule = problems.reduce((acc, p) => ((acc[p.split(/\s+/)[1]] = (acc[p.split(/\s+/)[1]] ?? 0) + 1), acc), {})
  console.error(problems.join('\n'))
  console.error(`\n${problems.length} class${problems.length > 1 ? 'es bypass' : ' bypasses'} the tokens: ${Object.entries(byRule).map(([r, n]) => `${n} ${r}`).join(', ')}`)
  process.exit(1)
}
console.log(`Token lint: no raw classes. ${arbCount} arbitrary px value${arbCount === 1 ? '' : 's'} (${arbitrary.size} distinct; --verbose lists them).`)
