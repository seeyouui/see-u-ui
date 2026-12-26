#!/usr/bin/env node
// Run the local Vitest CLI with the same opt-in environment on Windows and POSIX.
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = new URL('../../', import.meta.url)
const vitest = fileURLToPath(new URL('node_modules/vitest/vitest.mjs', root))
const name = process.argv[2] === 'interactions' ? 'interactions' : 'mount'
const result = spawnSync(process.execPath, [vitest, 'run', `scripts/perf/bench-${name}.test.ts`, '--maxWorkers=1'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, SEE_PERF: '1' }
})
if (result.error) throw result.error
process.exitCode = result.status ?? 1
