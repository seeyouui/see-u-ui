/**
 * Patches see-u-ui-npm root package.json with tree-shaking DX fields.
 * Standalone helper for older npm mirrors. The pinned wrapper maintains its manifest directly.
 *
 * Usage: node scripts/patch-npm-package-json.mjs <path-to-npm-package.json>
 */
import { readFileSync, writeFileSync } from 'node:fs'

const target = process.argv[2]
if (!target) {
  console.error('Usage: node scripts/patch-npm-package-json.mjs <package.json>')
  process.exit(1)
}

const data = JSON.parse(readFileSync(target, 'utf8'))

data.sideEffects = ['**/*.css', '**/*.scss', './src/theme.scss', './src/index.scss', './src/variables.scss']

const exportsField = data.exports && typeof data.exports === 'object' ? { ...data.exports } : {}
const root = exportsField['.'] || {
  types: './dist/index.d.ts',
  import: './src/index.ts',
  require: './src/index.ts'
}

const next = {
  '.': root,
  './resolver': exportsField['./resolver'] ?? {
    types: './src/resolver.ts',
    import: './src/resolver.ts',
    require: './src/resolver.ts',
    default: './src/resolver.ts'
  },
  './theme.scss': './src/theme.scss',
  './index.scss': './src/index.scss'
}

for (const [k, v] of Object.entries(exportsField)) {
  if (k === '.' || k === './resolver' || k === './theme.scss' || k === './index.scss' || k === './*') continue
  next[k] = v
}
next['./*'] = './*'

data.exports = next
writeFileSync(target, JSON.stringify(data, null, 2) + '\n')
console.log('patched', target)
