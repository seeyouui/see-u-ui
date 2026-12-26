// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createApp } from 'vue'
import { compileScript, compileTemplate, parse } from 'vue/compiler-sfc'
import * as library from '../../uni_modules/see-u-ui'

const components = 'uni_modules/see-u-ui/components'
const files = readdirSync(components, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.vue'))
  .map((file) => file.replaceAll('\\', '/'))

describe('cross-platform component paths', () => {
  it('registers each public SFC exactly once and exports the same component by name', () => {
    const app = createApp({})
    const register = vi.spyOn(app, 'component')
    app.use(library.default)
    const entries = register.mock.calls.map(([name, component]) => [name, component])
    const names = files.map((file) => readFileSync(join(components, file), 'utf8').match(/defineOptions\(\{\s*name: '([^']+)'/)?.[1])
    expect(entries.map(([name]) => name).sort()).toEqual(names.sort())
    for (const [name, component] of entries) {
      expect(library[name as keyof typeof library]).toBe(component)
    }
  })

  it('resolves every component and nested child through the first matching easycom rule', () => {
    const pages = JSON.parse(readFileSync('pages.json', 'utf8').replace(/^\s*\/\/.*$/gm, ''))
    const rules = Object.entries<string>(pages.easycom.custom)
    const missing = files.filter((file) => {
      const tag = file.slice(file.lastIndexOf('/') + 1, -4)
      const rule = rules.find(([pattern]) => new RegExp(pattern).test(tag))
      return !rule || tag.replace(new RegExp(rule[0]), rule[1]) !== `@/${components}/${file}`
    })
    expect(missing).toEqual([])
  })

  it('keeps runtime imports independent of the host project @ alias for npm installs', () => {
    const hostImports = files.filter((file) => /^\s*import\s+.*['"]@\//m.test(readFileSync(join(components, file), 'utf8')))
    expect(hostImports).toEqual([])
  })

  it.each(['H5', 'MP-WEIXIN'])('binds child components locally for standalone imports on %s', async (platform) => {
    const { conditionalCompilationPlugin } = await vi.importActual<{
      conditionalCompilationPlugin: (platform: string) => { transform: (source: string, id: string) => { code: string } | undefined }
    }>('../plugins/conditional-compilation')
    const { transform } = conditionalCompilationPlugin(platform)
    const missing: string[] = []
    for (const file of files) {
      const filename = join(components, file)
      const raw = readFileSync(filename, 'utf8')
      if (!/<(?:see-|See[A-Z])/.test(raw)) continue
      const { descriptor, errors } = parse(transform(raw, filename)?.code ?? raw, { filename })
      expect(errors).toEqual([])
      if (!descriptor.template) continue
      const { bindings } = compileScript(descriptor, {
        id: file,
        fs: { fileExists: existsSync, readFile: (path) => readFileSync(path, 'utf8') }
      })
      const template = compileTemplate({
        id: file,
        filename,
        source: descriptor.template.content,
        compilerOptions: { bindingMetadata: bindings }
      })
      expect(template.errors).toEqual([])
      // 仍出现在 components 中的标签需要运行时全局注册。
      for (const tag of template.ast!.components) {
        if (/^(see-|See[A-Z])/.test(tag)) missing.push(file + ' → ' + tag)
      }
    }
    expect(missing).toEqual([])
  })

  it('mounts the toast host in each demo using the imperative toast API', () => {
    const missing = readdirSync('pages', { recursive: true, encoding: 'utf8' }).filter((file) => {
      if (!file.endsWith('.vue')) return false
      const page = readFileSync(join('pages', file), 'utf8')
      return /\btoast\.\w+\s*\(/.test(page) && !/<see-toast[\s/>]/.test(page)
    })
    expect(missing).toEqual([])
  })
})
