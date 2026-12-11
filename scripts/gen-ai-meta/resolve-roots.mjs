// Resolve sibling doc/npm roots for AI meta generators.
// Priority: env → nearby/sibling dirs (walk up) → legacy Windows path if it exists.
import fs from 'node:fs'
import path from 'node:path'
import url from 'node:url'

const __dirname = path.dirname(url.fileURLToPath(import.meta.url))
export const ROOT = path.resolve(__dirname, '../..')

const LEGACY_DOC = 'E:/000seeuui/see-u-ui-doc'
const LEGACY_NPM = 'E:/000seeuui/see-u-ui-npm'

function firstExisting(candidates) {
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return path.resolve(c)
  }
  return ''
}

/** Walk up from ROOT looking for <dirName> as a child of each ancestor (and ancestor/seeyouui/). */
function findNearby(dirName) {
  const hits = []
  let dir = ROOT
  for (let i = 0; i < 5; i++) {
    const parent = path.dirname(dir)
    if (parent === dir) break
    hits.push(path.join(parent, dirName))
    hits.push(path.join(parent, 'seeyouui', dirName))
    dir = parent
  }
  return firstExisting(hits)
}

export function resolveDocRoot() {
  return (
    firstExisting([process.env.SEE_UI_DOC_ROOT]) ||
    findNearby('see-u-ui-doc') ||
    firstExisting([LEGACY_DOC]) ||
    path.resolve(ROOT, '../see-u-ui-doc')
  )
}

export function resolveNpmRoot() {
  return (
    firstExisting([process.env.SEE_UI_NPM_ROOT]) ||
    findNearby('see-u-ui-npm') ||
    firstExisting([LEGACY_NPM]) ||
    path.resolve(ROOT, '../see-u-ui-npm')
  )
}
