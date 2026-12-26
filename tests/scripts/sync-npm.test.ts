// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

const fixtures: string[] = []
afterEach(() => {
  for (const dir of fixtures.splice(0)) rmSync(dir, { recursive: true, force: true })
})

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'see-ui-sync-'))
  fixtures.push(root)
  const src = join(root, 'uni_modules', 'see-u-ui')
  const npm = join(root, 'package')
  const dest = join(npm, 'src')
  for (const dir of [src, npm, join(root, 'scripts')]) mkdirSync(dir, { recursive: true })
  const script = join(root, 'scripts', 'sync-npm.mjs')
  copyFileSync('scripts/sync-npm.mjs', script)
  writeFileSync(join(npm, 'package.json'), '{"name":"see-u-ui"}')
  writeFileSync(join(src, 'package.json'), '{"id":"see-u-ui"}')
  writeFileSync(join(src, 'index.ts'), 'old')
  const sync = () => spawnSync(process.execPath, [script], { env: { ...process.env, SEE_UI_NPM_ROOT: npm }, encoding: 'utf8' })
  return { root, src, npm, dest, sync }
}

describe('npm source projection', () => {
  it('preserves compiled resolver entry points when patching an older npm mirror', () => {
    const { npm } = fixture()
    const target = join(npm, 'package.json')
    const resolver = { import: './dist/resolver.js', require: './dist/resolver.cjs' }
    writeFileSync(target, JSON.stringify({ exports: { './resolver': resolver } }))
    const result = spawnSync(process.execPath, ['scripts/patch-npm-package-json.mjs', target], { encoding: 'utf8' })
    expect(result.status, result.stderr).toBe(0)
    expect(JSON.parse(readFileSync(target, 'utf8')).exports['./resolver']).toEqual(resolver)
  })

  it('updates content even when size and timestamp match, and prunes removed files', () => {
    const { src, dest, sync } = fixture()
    const time = new Date(0)
    const input = join(src, 'index.ts')
    const output = join(dest, 'index.ts')
    writeFileSync(join(src, 'removed.ts'), 'removed')
    utimesSync(input, time, time)
    expect(sync().status).toBe(0)
    expect(readFileSync(output, 'utf8')).toBe('old')
    rmSync(join(src, 'removed.ts'))
    writeFileSync(input, 'new')
    utimesSync(input, time, time)
    utimesSync(output, time, time)
    expect(sync().status).toBe(0)
    expect(readFileSync(output, 'utf8')).toBe('new')
    expect(existsSync(join(dest, 'removed.ts'))).toBe(false)
    expect(sync().status).toBe(0)
  })

  it('refuses to overwrite local edits or include unmanaged files in the package', () => {
    const { dest, sync } = fixture()
    expect(sync().status).toBe(0)
    writeFileSync(join(dest, 'index.ts'), 'local change')
    expect(sync().status).not.toBe(0)
    expect(readFileSync(join(dest, 'index.ts'), 'utf8')).toBe('local change')
  })

  it('refuses a different package and a symlinked destination', () => {
    const { root, npm, dest, sync } = fixture()
    writeFileSync(join(npm, 'package.json'), '{"name":"unrelated"}')
    expect(sync().status).not.toBe(0)
    expect(existsSync(dest)).toBe(false)
    writeFileSync(join(npm, 'package.json'), '{"name":"see-u-ui"}')
    const other = join(root, 'other')
    mkdirSync(other)
    symlinkSync(other, dest, 'junction')
    expect(sync().status).not.toBe(0)
    expect(existsSync(join(other, 'index.ts'))).toBe(false)
  })
})
