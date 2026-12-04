#!/usr/bin/env node
// Packs the built library for projects that use it before it is on npm:
// .pack/design-system.tgz, always the same path (and free of the package
// name, which will change), so a project updates with one command.
// Run through `npm run pack:local`, which builds docs and library first.

import { execFileSync } from 'node:child_process'
import { mkdirSync, renameSync, rmSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(import.meta.url), '../..')
const out = join(root, '.pack')
rmSync(out, { recursive: true, force: true })
mkdirSync(out)
execFileSync('npm', ['pack', '--pack-destination', out], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] })
const [file] = readdirSync(out).filter((f) => f.endsWith('.tgz'))
const target = join(out, 'design-system.tgz')
renameSync(join(out, file), target)
console.log(`\nPacked ${file} as ${target}\nIn a project, install or update with:\n\n  npm install ${target}\n`)
