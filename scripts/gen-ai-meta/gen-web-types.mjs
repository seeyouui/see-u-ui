// 从 registry.json 生成 JetBrains web-types.json（IDE 自动补全）
// 运行：node scripts/gen-ai-meta/gen-web-types.mjs
import fs from 'node:fs'
import path from 'node:path'
import url from 'node:url'

import { ROOT, resolveNpmRoot } from './resolve-roots.mjs'

const __dirname = path.dirname(url.fileURLToPath(import.meta.url))
const PKG_DIR = path.join(ROOT, 'uni_modules/see-u-ui')
// npm src/: SEE_UI_NPM_ROOT → sibling ../see-u-ui-npm → legacy Windows path；仅在存在时写入
const npmRoot = resolveNpmRoot()
const NPM_SRC = path.join(npmRoot, 'src')
const SITE = 'https://www.seeuui.cn'

const reg = JSON.parse(fs.readFileSync(path.join(__dirname, 'registry.json'), 'utf8'))

// onXxx -> on-xxx（整体驼峰转 kebab，保留 on 前缀，对齐模板绑定 @on-xxx）
function toKebab(name) {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

// 从 description 中拆出 @default（支持引号内空格）；优先用 registry 的 default 字段
function splitDefault(desc) {
  if (!desc) return { def: undefined, text: '' }
  const idx = desc.indexOf('@default')
  if (idx < 0) return { def: undefined, text: desc.trim() }
  const before = desc.slice(0, idx).trim()
  let rest = desc.slice(idx + '@default'.length).trim()
  let def
  if (rest.startsWith("'") || rest.startsWith('"')) {
    const q = rest[0]
    let i = 1
    while (i < rest.length) {
      if (rest[i] === '\\') {
        i += 2
        continue
      }
      if (rest[i] === q) break
      i++
    }
    def = rest.slice(0, i + 1)
    rest = rest.slice(i + 1).trim()
  } else {
    const m = rest.match(/^(\S+)/)
    def = m ? m[1] : undefined
    rest = m ? rest.slice(m[1].length).trim() : ''
  }
  const text = [before, rest].filter(Boolean).join(' ').trim()
  return { def, text }
}

function mapProp(p) {
  const split = splitDefault(p.description)
  const def = p.default !== undefined && p.default !== null ? p.default : split.def
  const text = p.default !== undefined && p.default !== null ? p.description || '' : split.text
  const attr = {
    name: p.name,
    value: { kind: 'expression', type: p.type }
  }
  if (text) attr.description = text
  if (def !== undefined) attr.default = def
  if (p.required) attr.required = true
  return attr
}

function mapTag(c) {
  const tag = {
    name: c.tag,
    description: c.description || c.title || c.name,
    'doc-url': c.docUrl ? SITE + c.docUrl : SITE,
    attributes: c.props.map(mapProp),
    events: c.emits.map((e) => {
      const ev = { name: toKebab(e.name) }
      if (e.description) ev.description = e.description
      return ev
    }),
    slots: c.slots.map((s) => ({ name: s }))
  }
  return tag
}

const webTypes = {
  $schema: 'https://json.schemastore.org/web-types',
  name: reg.library,
  version: reg.version,
  'js-types-syntax': 'typescript',
  'description-markup': 'markdown',
  framework: 'vue',
  'framework-config': {
    'enable-when': {
      'node-packages': [reg.library]
    }
  },
  contributions: {
    html: {
      tags: reg.components.map(mapTag)
    }
  }
}

const json = JSON.stringify(webTypes, null, 2) + '\n'

// 目标1：uni_modules 包（HBuilderX 场景 + src 镜像源）
const out = path.join(PKG_DIR, 'web-types.json')
fs.writeFileSync(out, json)
// Legacy source mirrors only. Pinned npm checkouts materialize the entire tree at once.
const written = [out]
if (fs.existsSync(NPM_SRC) && !fs.existsSync(path.join(npmRoot, '.gitmodules')) && !fs.existsSync(path.join(npmRoot, '.see-u-ui-src.sha256'))) {
  const npmOut = path.join(NPM_SRC, 'web-types.json')
  fs.writeFileSync(npmOut, json)
  written.push(npmOut)
}
console.log('[gen-web-types] 写入：' + written.join(', '))

// 单值指标取证
const tags = webTypes.contributions.html.tags
const attrTotal = tags.reduce((n, t) => n + t.attributes.length, 0)
const evTotal = tags.reduce((n, t) => n + t.events.length, 0)
const slotTotal = tags.reduce((n, t) => n + t.slots.length, 0)
fs.writeFileSync(
  path.join(__dirname, '_web-types.txt'),
  'tags=' + tags.length + ' attrs=' + attrTotal + ' events=' + evTotal + ' slots=' + slotTotal + ' bytes=' + fs.statSync(out).size
)
