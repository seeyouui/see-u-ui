#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '../..')
const LIB = path.join(ROOT, 'uni_modules/see-u-ui')

function walk(dir, pred) {
  const out = []
  if (!fs.existsSync(dir)) return out
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name)
    const st = fs.statSync(p)
    if (st.isDirectory()) out.push(...walk(p, pred))
    else if (!pred || pred(p)) out.push(p)
  }
  return out
}

function bytesOf(files) {
  let raw = 0
  const parts = []
  for (const f of files) {
    const buf = fs.readFileSync(f)
    raw += buf.length
    parts.push(buf)
  }
  const joined = Buffer.concat(parts)
  const gz = gzipSync(joined, { level: 9 }).length
  return { files: files.length, raw, gzip: gz }
}

function fmt(n) {
  if (n < 1024) return n + ' B'
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB'
  return (n / (1024 * 1024)).toFixed(2) + ' MB'
}

const allVue = walk(path.join(LIB, 'components'), (p) => p.endsWith('.vue'))
const allTs = walk(path.join(LIB, 'components'), (p) => /\.(ts|js)$/.test(p))
const allScss = walk(LIB, (p) => p.endsWith('.scss'))
const utils = walk(path.join(LIB, 'utils'), (p) => /\.(ts|js|vue|scss)$/.test(p))
const locale = walk(path.join(LIB, 'locale'), (p) => /\.(ts|js)$/.test(p))

const heavy = [
  'see-table',
  'see-virtual-list',
  'see-waterfall',
  'see-index-list',
  'see-picker',
  'see-cascader',
  'see-calendar',
  'see-list',
  'see-form',
  'see-select',
  'see-datetime-picker'
]

const report = {
  generatedAt: new Date().toISOString(),
  library: {
    componentsVue: bytesOf(allVue),
    componentsTs: bytesOf(allTs),
    scss: bytesOf(allScss),
    utils: bytesOf(utils),
    locale: bytesOf(locale),
    indexTs: bytesOf([path.join(LIB, 'index.ts')]),
    installTs: bytesOf([path.join(LIB, 'install.ts')]),
    publicEntry: bytesOf(['index.ts', 'install.ts', 'component-exports.ts'].map((name) => path.join(LIB, name)).filter((p) => fs.existsSync(p))),
    webTypes: bytesOf([path.join(LIB, 'web-types.json')].filter((p) => fs.existsSync(p)))
  },
  heavyComponents: {}
}

for (const name of heavy) {
  const dir = path.join(LIB, 'components', name)
  const files = walk(dir, (p) => /\.(vue|ts|scss)$/.test(p))
  report.heavyComponents[name] = bytesOf(files)
}

report.summary = {
  fullAllVueRaw: report.library.componentsVue.raw,
  fullAllVueGzip: report.library.componentsVue.gzip,
  fullScssRaw: report.library.scss.raw,
  fullScssGzip: report.library.scss.gzip,
  installTsRaw: report.library.installTs.raw,
  note: 'Proxy sizes from source (not webpack/vite output). On-demand ≈ one heavy component dir; full ≈ all SFCs.'
}

const outDir = process.env.SEE_PERF_OUT || path.join(ROOT, 'scripts/perf')
fs.mkdirSync(outDir, { recursive: true })
const outFile = path.join(outDir, 'size-baseline.json')
fs.writeFileSync(outFile, JSON.stringify(report, null, 2) + String.fromCharCode(10))

console.log('=== SeeYouUI size baseline ===')
console.log(
  'all .vue :',
  fmt(report.library.componentsVue.raw),
  'raw /',
  fmt(report.library.componentsVue.gzip),
  'gzip',
  '(' + report.library.componentsVue.files + ' files)'
)
console.log('all .scss:', fmt(report.library.scss.raw), 'raw /', fmt(report.library.scss.gzip), 'gzip')
console.log('utils    :', fmt(report.library.utils.raw), 'raw /', fmt(report.library.utils.gzip), 'gzip')
console.log('locale   :', fmt(report.library.locale.raw), 'raw /', fmt(report.library.locale.gzip), 'gzip')
console.log('public entry (index, install, component exports):', fmt(report.library.publicEntry.raw))
console.log('--- heavy component dirs ---')
for (const [k, v] of Object.entries(report.heavyComponents)) {
  console.log(k.padEnd(22), fmt(v.raw).padStart(10), 'raw /', fmt(v.gzip).padStart(10), 'gzip')
}
console.log('wrote', outFile)
