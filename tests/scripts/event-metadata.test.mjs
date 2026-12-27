// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { compileScript, compileTemplate, parse } from 'vue/compiler-sfc'
import { camelize, capitalize } from 'vue'
import ts from 'typescript'
import { parseEmits, parseProps } from '../../scripts/gen-ai-meta/parse.mjs'
import { defineMeta } from '../../uni_modules/see-u-ui/utils/shared/define-meta.mjs'
import { SeeYouUIResolver } from '../../uni_modules/see-u-ui/resolver'

// In setup(), local variables can shadow prop names in the bindings map.
function runtimeProps(content) {
  const source = ts.createSourceFile('component.ts', content, ts.ScriptTarget.Latest, true)
  function visit(node) {
    if (ts.isPropertyAssignment(node) && node.name.getText() === 'props' && ts.isObjectLiteralExpression(node.initializer)) {
      return node.initializer.properties.map((p) => ({ name: p.name.text, required: /required: true/.test(p.getText()) }))
    }
    return ts.forEachChild(node, visit)
  }
  return visit(source) ?? []
}

describe('component API metadata', () => {
  it('keeps example order, shared docs and custom export names when expanding component metadata', () => {
    const fields = {
      title: '表单项',
      category: '表单组件',
      description: '表单内的输入项',
      examples: [
        ['示例', '<see-form-item />'],
        ['示例', '<see-form-item field="email" />']
      ]
    }
    expect(defineMeta('see-form-item', { ...fields, docs: 'form' })).toEqual({
      ...fields,
      tag: 'see-form-item',
      name: 'SeeFormItem',
      titleEn: 'Form',
      docUrl: '/components/form/',
      examples: [
        { title: '示例', code: '<see-form-item />' },
        { title: '示例', code: '<see-form-item field="email" />' }
      ]
    })
    expect(defineMeta('see-backtop', { ...fields, name: 'SeeBackTop', related: ['see-icon'] })).toMatchObject({
      titleEn: 'BackTop',
      docUrl: '/components/backtop/',
      related: ['see-icon']
    })
  })

  it('uses public export names in the registry and resolves every tag to its Vue file', () => {
    const { components } = JSON.parse(readFileSync('scripts/gen-ai-meta/registry.json', 'utf8'))
    const file = 'uni_modules/see-u-ui/component-exports.ts'
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest)
    const names = new Set()
    for (const statement of source.statements) {
      if (!ts.isExportDeclaration(statement) || !statement.exportClause || !ts.isNamedExports(statement.exportClause)) continue
      for (const item of statement.exportClause.elements) names.add(item.name.text)
    }
    const resolver = SeeYouUIResolver()
    const tags = new Set(components.map((item) => item.tag))
    for (const { tag, name, related } of components) {
      expect(names.has(name), name).toBe(true)
      for (const ref of related) expect(tags.has(ref) || names.has(ref), `${tag} → ${ref}`).toBe(true)
      const from = `see-u-ui/src/components/${tag}/${tag}.vue`
      expect(resolver.resolve(name), tag).toEqual({ from })
      expect(resolver.resolve(capitalize(camelize(tag))), tag).toEqual({ from })
    }
  })

  it('reads static defaults, keeps documented i18n fallbacks and never evaluates code', () => {
    const props = parseProps(`withDefaults(defineProps<{
      mode?: string
      enabled?: boolean
      offset?: number[]
      options?: { size: number }
      data?: string
      /** Label @default 'Send now' */
      label?: string
      /** Position @default { left: 1, top: 2 } */
      position?: { left: number, top: number }
    }>(), {
       mode: 'aspectFit', enabled: false, offset: () => [10, 20], options: () => ({ size: 4 }),
       data: () => loadData(), label: ''
    })`)
    expect(props.map((p) => p.default)).toEqual(["'aspectFit'", 'false', '[10, 20]', '{ size: 4 }', undefined, "'Send now'", '{ left: 1, top: 2 }'])
    expect(props.at(-1).description).toBe('Position')
  })

  it('keeps multiline unions and nested fields within their owning props', () => {
    const props = parseProps(`const props = defineProps<{
      /** Picture fit */
      mode?:
        | 'aspectFit'
        | 'bottom left'
      countUp?: {
        duration?: number
        animateDuration?: number
      }
      title: string
    }>()`)
    expect(props).toEqual([
      { name: 'mode', type: "'aspectFit' | 'bottom left'", required: false, description: 'Picture fit' },
      { name: 'countUp', type: '{ duration?: number; animateDuration?: number }', required: false, description: '' },
      { name: 'title', type: 'string', required: true, description: '' }
    ])
  })

  it('supports multi-line and same-line event tuples', () => {
    const events = parseEmits(`defineEmits<{
       onSelect: [
         detail: { index: number },
         name: string
       ]
       onOpen: []; onClose: []
    }>()`)
    expect(events.map(({ name, payload }) => [name, payload])).toEqual([
      ['onSelect', 'detail: { index: number }, name: string'],
      ['onOpen', ''],
      ['onClose', '']
    ])
  })
  it('reads Vue tuple declarations only from the referenced type', () => {
    const vue = 'const emit = defineEmits<PanelEmits>()\nconst state = { ignored: [] }'
    const types = `
      export type Other = { ignored: [] }
      export type PanelEmits = {
        /** Open state */
        'update:show': [value: boolean]
        onSelect: [item: { ids: number[] }, index: number]
        onClose: []
      }
    `
    expect(parseEmits(vue, types)).toEqual([
      { name: 'update:show', payload: 'value: boolean', description: 'Open state' },
      { name: 'onSelect', payload: 'item: { ids: number[] }, index: number', description: '' },
      { name: 'onClose', payload: '', description: '' }
    ])
    expect(parseEmits(vue)).toEqual([])
  })

  it('preserves inline overloads, optional event parameters and local interfaces', () => {
    expect(parseEmits("defineEmits<{ (e?: 'onClick'): void }>()")).toEqual([{ name: 'onClick', payload: '', description: '' }])
    expect(parseEmits('interface E { onOpen: [] }\nconst emit = defineEmits<E>()')).toEqual([{ name: 'onOpen', payload: '', description: '' }])
    expect(parseEmits("defineEmits<{ (e: 'click', value: number): void }>()")[0].payload).toBe('value: number')
  })

  it('compiles the templates and setup scripts served to documentation and MCP clients', () => {
    const { components } = JSON.parse(readFileSync('scripts/gen-ai-meta/registry.json', 'utf8'))
    for (const { tag, examples } of components) {
      expect(examples.length, tag).toBeGreaterThan(0)
      for (const { title, code } of examples) {
        const filename = tag + '.vue'
        const label = tag + ' / ' + title
        const source = /^\s*<(?:script\b|template>)/.test(code) ? code : '<template>' + code + '</template>'
        const { descriptor, errors } = parse(source, { filename })
        expect(errors, label).toEqual([])
        if (descriptor.script || descriptor.scriptSetup) compileScript(descriptor, { id: tag })
        expect(descriptor.template?.content, label).toBeTruthy()
        const template = compileTemplate({ source: descriptor.template.content, filename, id: tag })
        expect(template.errors, label).toEqual([])
      }
    }
  })

  it('includes the typed events in the distributed registry', () => {
    const { components } = JSON.parse(readFileSync('scripts/gen-ai-meta/registry.json', 'utf8'))
    const events = (tag) => components.find((c) => c.tag === tag).emits.map((e) => e.name)
    expect(events('see-copy')).toEqual(['onSuccess', 'onError', 'onClick'])
    for (const tag of ['see-action-sheet', 'see-modal', 'see-popconfirm']) {
      expect(events(tag)).toContain('update:show')
      expect(events(tag)).toContain('onCancel')
    }
    expect(events('see-link')).toContain('onClick')
  })

  it('matches the runtime props and emits compiled by Vue for every registered component', () => {
    const { components } = JSON.parse(readFileSync('scripts/gen-ai-meta/registry.json', 'utf8'))
    const fs = { fileExists: existsSync, readFile: (path) => readFileSync(path, 'utf8') }
    for (const { tag, props, emits } of components) {
      const filename = resolve('uni_modules/see-u-ui/components', tag, tag + '.vue').replaceAll('\\', '/')
      // Conditional template branches are compiled separately by uni-app. Only the scripts declare emits.
      const source = fs
        .readFile(filename)
        .match(/<script\b[^>]*>[\s\S]*?<\/script>/g)
        .join('\n')
      const { descriptor } = parse(source, { filename })
      const { content } = compileScript(descriptor, { id: tag, fs })
      expect(
        props.map(({ name, required }) => ({ name, required })),
        tag
      ).toEqual(runtimeProps(content))
      const runtime = content.match(/^\s*emits:\s*(\[.*\])[,\s]*$/m)
      expect(
        emits.map((e) => e.name),
        tag
      ).toEqual(runtime ? JSON.parse(runtime[1]) : [])
    }
  }, 30000)

  it('preserves property and event signatures in the model reference', () => {
    const full = readFileSync('llms-full.txt', 'utf8')
    expect(full).toContain('`onSuccess(text: string)`')
    expect(full).toContain('`update:show(value: boolean)`')
    expect(full).toContain('`urls?: string[] = []`')
    expect(full).toContain('`name: string | number`')
  })
})
