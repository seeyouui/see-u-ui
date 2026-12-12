#!/usr/bin/env node
/**
 * SeeYouUI mount/update micro-benchmarks via Vitest environment bootstrap.
 * Runs as: node --experimental-vm-modules mixed with vitest — prefer pnpm exec vitest run scripts/perf/bench-mount.test.ts
 * This file is a thin runner that shells to vitest for stable Vue SFC transform.
 */
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '../..')
const r = spawnSync(
  'pnpm',
  ['exec', 'vitest', 'run', 'scripts/perf/bench-mount.test.ts', '--reporter=dot'],
  { cwd: ROOT, stdio: 'inherit', env: { ...process.env, SEE_PERF: '1' } }
)
process.exit(r.status ?? 1)
