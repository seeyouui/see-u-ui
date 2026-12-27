// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import en from '../../uni_modules/see-u-ui/locale/messages/en'
import zhCN from '../../uni_modules/see-u-ui/locale/messages/zh-CN'
import legacyMessages from '../../locale-demo'

const demo = import.meta.glob('../../locale-demo/messages/*.ts', { eager: true, import: 'default' })
const library = import.meta.glob(['../../uni_modules/see-u-ui/locale/messages/*.ts', '!../../uni_modules/see-u-ui/locale/messages/{zh-CN,en}.ts'], {
  eager: true,
  import: 'default'
})

function collect(groups) {
  const merged = { 'zh-CN': {}, en: {} }
  for (const [name, pair] of Object.entries(groups)) {
    expect(Object.keys(pair.en), name).toEqual(Object.keys(pair['zh-CN']))
    for (const lang of Object.keys(merged)) {
      for (const [key, text] of Object.entries(pair[lang])) {
        if (Object.hasOwn(merged[lang], key)) throw new Error(name + ' redefines ' + key)
        merged[lang][key] = text
      }
    }
  }
  return merged
}

describe('locale isolation', () => {
  it('lists every component route once and keeps gallery-specific labels', async () => {
    const { default: sections } = await import('../../pages/index/catalog')
    const { pages } = JSON.parse(readFileSync('pages.json', 'utf8').replace(/^\s*\/\/.*$/gm, ''))
    const routes = pages.filter(({ path }) => path.startsWith('pages/see')).map(({ path }) => '/' + path)
    const entries = sections.flatMap((section) => section.componentsList)
    expect(entries.map(({ url }) => url).sort()).toEqual(routes.sort())
    for (const { titleKey } of sections) expect(legacyMessages.en[titleKey]).toBeTruthy()
    for (const { title, en } of entries) expect(title.startsWith(en + ' '), en).toBe(true)
    expect(entries.find(({ en }) => en === 'Color').title).toBe('Color 色彩')
    expect(entries.find(({ en }) => en === 'Select').title).toBe('Select 经典下拉框')
  })

  it('preserves the standalone full demo dictionary without importing it from the app', () => {
    expect(legacyMessages).toEqual(collect(demo))
    expect(readFileSync('main.js', 'utf8')).toContain("from '@/locale-demo/runtime'")
  })

  it('ships exactly the component keys in both languages', () => {
    expect({ 'zh-CN': zhCN, en }).toEqual(collect(library))
    expect(Object.keys(collect(demo).en).filter((key) => Object.hasOwn(en, key))).toEqual([])
  })

  it('loads every route title and literal translation using only shared and page imports', () => {
    const { pages } = JSON.parse(readFileSync('pages.json', 'utf8').replace(/^\s*\/\/.*$/gm, ''))
    const used = new Set(['navbar'])
    for (const { path } of pages) {
      const code = readFileSync(path + '.vue', 'utf8')
      expect(code, path).not.toContain("from '@/locale-demo'")
      const keys = new Set([...Object.keys(en), ...Object.keys(demo['../../locale-demo/messages/navbar.ts'].en)])
      for (const [, name] of code.matchAll(/from '@\/locale-demo\/messages\/(\w+)'/g)) {
        used.add(name)
        for (const key of Object.keys(demo['../../locale-demo/messages/' + name + '.ts'].en)) keys.add(key)
      }
      const title = code.match(/useDemoI18n\('([^']+)'/)?.[1]
      expect(keys.has(title), path + ' ' + title).toBe(true)
      for (const [, key] of code.matchAll(/\bt\(\s*['"]([^'"]+)['"]\s*[,)]/g)) {
        expect(keys.has(key), path + ' ' + key).toBe(true)
      }
    }
    expect(used.size).toBe(Object.keys(demo).length)
  })
})
