// Render the pinned library as npm's public src/ tree. Never overwrite an edited copy.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = path.join(root, 'uni_modules/see-u-ui')
const target = path.resolve(process.argv[2] || process.env.SEE_UI_NPM_ROOT || path.join(root, '../see-u-ui-npm'))
const dest = path.join(target, 'src')
const stamp = path.join(target, '.see-u-ui-src.sha256')

if (!fs.existsSync(target) && !process.argv[2] && !process.env.SEE_UI_NPM_ROOT) {
  console.log('[sync-npm] No sibling see-u-ui-npm checkout, skipping')
  process.exit(0)
}

function manifest(dir) {
  return JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
}

if (manifest(target).name !== 'see-u-ui' || manifest(source).id !== 'see-u-ui' || !fs.existsSync(path.join(source, 'index.ts'))) {
  throw new Error('Expected the SeeYouUI library and npm package root')
}

function snapshot(dir) {
  const files = new Map()
  const hash = createHash('sha256')
  function visit(rel) {
    const file = path.join(dir, rel)
    const stat = fs.lstatSync(file)
    if (stat.isDirectory()) {
      for (const name of fs.readdirSync(file).sort()) {
        if (dir === source && ['.git', 'node_modules', '.DS_Store'].includes(name)) continue
        visit(rel ? rel + '/' + name : name)
      }
    } else if (stat.isFile()) {
      const data = fs.readFileSync(file)
      files.set(rel, data)
      hash.update(JSON.stringify([rel, data.length])).update(data)
    } else {
      throw new Error('Refusing link or special file: ' + file)
    }
  }
  if (fs.lstatSync(dir, { throwIfNoEntry: false })) visit('')
  return { files, digest: hash.digest('hex') }
}

const next = snapshot(source)
const current = snapshot(dest)
const marker = fs.lstatSync(stamp, { throwIfNoEntry: false })
if (marker && !marker.isFile()) throw new Error('Invalid sync marker: ' + stamp)
const previous = marker && fs.readFileSync(stamp, 'utf8').trim()
if (next.digest !== current.digest) {
  if (current.files.size && current.digest !== previous) {
    throw new Error('Local changes in ' + dest + '. Back them up and move that directory before syncing.')
  }

  const stage = fs.mkdtempSync(path.join(target, '.see-u-ui-stage-'))
  const fresh = path.join(stage, 'src')
  const backup = path.join(stage, 'old')
  for (const [rel, data] of next.files) {
    const file = path.join(fresh, rel)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, data)
  }
  if (fs.existsSync(dest)) fs.renameSync(dest, backup)
  try {
    fs.renameSync(fresh, dest)
  } catch (err) {
    if (fs.existsSync(backup)) fs.renameSync(backup, dest)
    throw err
  }
  fs.rmSync(stage, { recursive: true })
}
if (previous !== next.digest) fs.writeFileSync(stamp, next.digest + '\n')
console.log('[sync-npm]', next.files.size, 'files', next.digest === current.digest ? 'unchanged' : 'updated')
