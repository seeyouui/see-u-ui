import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { mountWithProps } from '../mountWithProps'
import { nextTick } from 'vue'
import SeeCascader from '../../uni_modules/see-u-ui/components/see-cascader/see-cascader.vue'
import type { CascaderOption } from '../../uni_modules/see-u-ui/components/see-cascader/type'

const options: CascaderOption[] = [
  {
    value: 'zhejiang',
    text: '浙江',
    children: [
      {
        value: 'hangzhou',
        text: '杭州',
        children: [
          { value: 'xihu', text: '西湖区' },
          { value: 'yuhang', text: '余杭区' }
        ]
      }
    ]
  },
  {
    value: 'jiangsu',
    text: '江苏',
    children: [{ value: 'nanjing', text: '南京', children: [{ value: 'xuanwu', text: '玄武区' }] }]
  }
]

describe('SeeCascader', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', {})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders trigger with placeholder', () => {
    const wrapper = mountWithProps(SeeCascader, { options })
    expect(wrapper.find('.see-cascader__trigger').exists()).toBe(true)
    expect(['请选择', 'Please select']).toContain(wrapper.find('.see-cascader__trigger-text').text())
  })

  it('shows selected path with default separator', async () => {
    const wrapper = mountWithProps(SeeCascader, { options, modelValue: ['zhejiang', 'hangzhou', 'xihu'] })
    await nextTick()
    expect(wrapper.find('.see-cascader__trigger-text').text()).toBe('浙江 / 杭州 / 西湖区')
  })

  it('stops at the first valid child outside the selected path and resolves that branch on demand', async () => {
    const children = [
      { value: 'a', text: 'A' },
      { value: 'b', text: 'B' }
    ]
    const last = vi.fn(() => ({ value: 'b', text: 'B' }))
    Object.defineProperty(children, 1, { get: last })
    const choices = [options[0], { value: 'other', text: 'Other', children }]
    const wrapper = mountWithProps(SeeCascader, { options: choices, modelValue: ['zhejiang'] })
    last.mockClear() // Vue Test Utils inspects nested props when mounting.
    await wrapper.get('.see-cascader__trigger').trigger('click')
    expect(wrapper.get('.see-cascader__option').text()).toContain('杭州')
    expect(last).not.toHaveBeenCalled()
    await wrapper.setProps({ modelValue: ['other', 'b'] })
    expect(wrapper.get('.see-cascader__trigger-text').text()).toBe('Other / B')
    await wrapper.get('.is-confirm').trigger('click')
    expect(wrapper.emitted('onConfirm')).toEqual([[['other', 'b']]])
    wrapper.unmount()
  })

  it('reads a path by index even with a custom iterator and a shadowed child array method', async () => {
    const path = ['zhejiang']
    Object.defineProperty(path, Symbol.iterator, { value: () => ['hangzhou'][Symbol.iterator]() })
    const children = Object.defineProperty([...options[0].children!], 'some', { value: () => false })
    const wrapper = mountWithProps(SeeCascader, { options: [{ ...options[0], children }], modelValue: path })
    await wrapper.get('.see-cascader__trigger').trigger('click')
    expect(wrapper.get('.see-cascader__trigger-text').text()).toBe('浙江')
    expect(wrapper.get('.see-cascader__option').text()).toContain('杭州')
    wrapper.unmount()
  })

  it('supports custom separator', async () => {
    const wrapper = mountWithProps(SeeCascader, { options, modelValue: ['zhejiang', 'hangzhou', 'xihu'], separator: ' > ' })
    await nextTick()
    expect(wrapper.find('.see-cascader__trigger-text').text()).toBe('浙江 > 杭州 > 西湖区')
  })

  it('shows clear button when isClearable and has value', async () => {
    const wrapper = mountWithProps(SeeCascader, { options, modelValue: ['zhejiang', 'hangzhou', 'xihu'], isClearable: true })
    await nextTick()
    expect(wrapper.find('.see-cascader__clear').exists()).toBe(true)
  })

  it('clears value and emits onClear', async () => {
    const wrapper = mountWithProps(SeeCascader, { options, modelValue: ['zhejiang', 'hangzhou', 'xihu'], isClearable: true })
    await nextTick()
    await wrapper.find('.see-cascader__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[]])
    expect(wrapper.emitted('onChange')?.[0]).toEqual([[]])
    expect(wrapper.emitted('onClear')).toBeTruthy()
  })

  it('auto confirms on leaf by default', async () => {
    const wrapper = mountWithProps(SeeCascader, { options })
    await wrapper.find('.see-cascader__trigger').trigger('click')
    await nextTick()
    const optionsEls = wrapper.findAll('.see-cascader__option')
    await optionsEls[0].trigger('click') // 浙江
    await nextTick()
    await wrapper.findAll('.see-cascader__option')[0].trigger('click') // 杭州
    await nextTick()
    await wrapper.findAll('.see-cascader__option')[0].trigger('click') // 西湖区 leaf
    await nextTick()
    expect(wrapper.emitted('onConfirm')?.[0]?.[0]).toEqual(['zhejiang', 'hangzhou', 'xihu'])
    expect(wrapper.find('.see-cascader__overlay').exists()).toBe(false)
  })

  it('does not auto confirm leaf when isCloseOnSelectLeaf is false', async () => {
    const wrapper = mountWithProps(SeeCascader, { options, isCloseOnSelectLeaf: false })
    await wrapper.find('.see-cascader__trigger').trigger('click')
    await nextTick()
    await wrapper.findAll('.see-cascader__option')[0].trigger('click')
    await nextTick()
    await wrapper.findAll('.see-cascader__option')[0].trigger('click')
    await nextTick()
    await wrapper.findAll('.see-cascader__option')[0].trigger('click')
    await nextTick()
    expect(wrapper.emitted('onConfirm')).toBeFalsy()
    expect(wrapper.find('.see-cascader__overlay').exists()).toBe(true)
    await wrapper.find('.see-cascader__toolbar-btn.is-confirm').trigger('click')
    expect(wrapper.emitted('onConfirm')?.[0]?.[0]).toEqual(['zhejiang', 'hangzhou', 'xihu'])
  })
})

describe('SeeCascader keyboard, a11y and edge cases', () => {
  const data: CascaderOption[] = [
    {
      value: 'zj',
      text: 'ZJ',
      children: [
        { value: 'hz', text: 'HZ' },
        { value: 'wz', text: 'WZ', disabled: true },
        { value: 'nb', text: 'NB' }
      ]
    },
    { value: 'js', text: 'JS', disabled: true },
    { value: 'sh', text: 'SH' }
  ]
  const opts = (w: ReturnType<typeof mount>) => w.findAll('.see-cascader__option')
  const openPanel = async (w: ReturnType<typeof mount>) => {
    await w.find('.see-cascader__trigger').trigger('click')
    await nextTick()
  }

  it('exposes button, tab and option semantics', async () => {
    const w = mountWithProps(SeeCascader, { options: data, modelValue: ['zj', 'hz'] })
    await nextTick()
    const trigger = w.find('.see-cascader__trigger')
    expect(trigger.attributes('role')).toBe('button')
    expect(trigger.attributes('tabindex')).toBe('0')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    await openPanel(w)
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(w.find('.see-cascader__tabs').attributes('role')).toBe('tablist')
    const tabs = w.findAll('.see-cascader__tab')
    expect(tabs[1].attributes('role')).toBe('tab')
    expect(tabs.map((t) => t.attributes('aria-selected'))).toEqual(['false', 'true'])
    expect(w.find('.see-cascader__list').attributes('role')).toBe('listbox')
    expect(opts(w)[0].attributes('role')).toBe('option')
    expect(opts(w).map((o) => o.attributes('aria-selected'))).toEqual(['true', 'false', 'false'])
    expect(opts(w).map((o) => o.attributes('aria-disabled'))).toEqual(['false', 'true', 'false'])
  })

  it('removes a disabled or readonly trigger from the tab order', () => {
    const d = mountWithProps(SeeCascader, { options: data, isDisabled: true })
    expect(d.find('.see-cascader__trigger').attributes('tabindex')).toBe('-1')
    expect(d.find('.see-cascader__trigger').attributes('aria-disabled')).toBe('true')
    const r = mountWithProps(SeeCascader, { options: data, isReadonly: true })
    expect(r.find('.see-cascader__trigger').attributes('tabindex')).toBe('-1')
  })

  it('uses a roving tabindex and removes disabled options from the tab order', async () => {
    const w = mountWithProps(SeeCascader, { options: data, isCloseOnSelectLeaf: false })
    await openPanel(w)
    expect(opts(w).map((o) => o.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
    await opts(w)[0].trigger('click')
    await nextTick()
    expect(opts(w).map((o) => o.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
    await opts(w)[2].trigger('click')
    await nextTick()
    expect(opts(w).map((o) => o.attributes('tabindex'))).toEqual(['-1', '-1', '0'])
  })

  it('opens the panel with Enter or Space on the trigger', async () => {
    const w = mountWithProps(SeeCascader, { options: data })
    await w.find('.see-cascader__trigger').trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(w.find('.see-cascader__overlay').exists()).toBe(true)
    const s = mountWithProps(SeeCascader, { options: data })
    await s.find('.see-cascader__trigger').trigger('keydown', { key: ' ' })
    await nextTick()
    expect(s.find('.see-cascader__overlay').exists()).toBe(true)
    const d = mountWithProps(SeeCascader, { options: data, isDisabled: true })
    await d.find('.see-cascader__trigger').trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(d.find('.see-cascader__overlay').exists()).toBe(false)
  })

  it('selects an option with Enter or Space and ignores repeated keydown', async () => {
    const w = mountWithProps(SeeCascader, { options: data })
    await openPanel(w)
    await opts(w)[0].trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(w.findAll('.see-cascader__tab')).toHaveLength(2)
    await opts(w)[2].trigger('keydown', { key: ' ', repeat: true })
    await nextTick()
    await nextTick()
    expect(w.emitted('onConfirm')).toBeFalsy()
    await opts(w)[2].trigger('keydown', { key: ' ' })
    await nextTick()
    await nextTick()
    expect(w.emitted('onConfirm')?.[0]?.[0]).toEqual(['zj', 'nb'])
  })

  it('ignores keyboard activation of disabled options', async () => {
    const w = mountWithProps(SeeCascader, { options: data })
    await openPanel(w)
    await opts(w)[1].trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(w.emitted('onConfirm')).toBeFalsy()
    await opts(w)[0].trigger('click')
    await nextTick()
    await opts(w)[1].trigger('keydown', { key: 'Enter' })
    await nextTick()
    await nextTick()
    expect(w.emitted('onConfirm')).toBeFalsy()
  })

  it('moves focus with Arrow keys, Home and End without changing the selection', async () => {
    const w = mount(SeeCascader, { props: { options: data }, attachTo: document.body })
    await openPanel(w)
    const items = opts(w)
    ;(items[0].element as HTMLElement).focus()
    await items[0].trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(document.activeElement).toBe(items[2].element)
    await items[2].trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(document.activeElement).toBe(items[0].element)
    await items[0].trigger('keydown', { key: 'End' })
    await nextTick()
    expect(document.activeElement).toBe(items[2].element)
    await items[2].trigger('keydown', { key: 'Home' })
    await nextTick()
    expect(document.activeElement).toBe(items[0].element)
    expect(w.findAll('.see-cascader__tab')).toHaveLength(1)
    w.unmount()
  })

  it('switches tabs with Arrow keys and goes back a level with ArrowLeft on an option', async () => {
    const w = mount(SeeCascader, { props: { options: data, modelValue: ['zj', 'hz'] }, attachTo: document.body })
    await nextTick()
    await openPanel(w)
    const tabs = w.findAll('.see-cascader__tab')
    expect(tabs).toHaveLength(2)
    await tabs[1].trigger('keydown', { key: 'ArrowLeft' })
    await nextTick()
    expect(w.findAll('.see-cascader__tab').map((t) => t.attributes('aria-selected'))).toEqual(['true', 'false'])
    expect(w.emitted('onTabChange')?.[0]).toEqual([0])
    await opts(w)[0].trigger('click')
    await nextTick()
    await opts(w)[0].trigger('keydown', { key: 'ArrowLeft' })
    await nextTick()
    expect(w.findAll('.see-cascader__tab').map((t) => t.attributes('aria-selected'))).toEqual(['true', 'false'])
    w.unmount()
  })

  it('confirms and cancels from the toolbar with the keyboard', async () => {
    const w = mountWithProps(SeeCascader, { options: data, modelValue: ['sh'] })
    await nextTick()
    await openPanel(w)
    await w.find('.see-cascader__toolbar-btn.is-confirm').trigger('keydown', { key: 'Enter' })
    expect(w.emitted('onConfirm')?.[0]?.[0]).toEqual(['sh'])
    const c = mountWithProps(SeeCascader, { options: data })
    await openPanel(c)
    await c.find('.see-cascader__toolbar-btn.is-cancel').trigger('keydown', { key: ' ' })
    expect(c.emitted('onCancel')).toBeTruthy()
    expect(c.find('.see-cascader__overlay').exists()).toBe(false)
  })

  it('closes the panel with Escape and removes the listener on close and unmount', async () => {
    const add = vi.spyOn(document, 'addEventListener')
    const remove = vi.spyOn(document, 'removeEventListener')
    const w = mount(SeeCascader, { props: { options: data }, attachTo: document.body })
    await openPanel(w)
    expect(add.mock.calls.some((c) => c[0] === 'keydown')).toBe(true)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(w.find('.see-cascader__overlay').exists()).toBe(false)
    expect(w.emitted('onCancel')).toBeTruthy()
    expect(remove.mock.calls.some((c) => c[0] === 'keydown')).toBe(true)
    await openPanel(w)
    const before = remove.mock.calls.filter((c) => c[0] === 'keydown').length
    w.unmount()
    expect(remove.mock.calls.filter((c) => c[0] === 'keydown').length).toBe(before + 1)
    add.mockRestore()
    remove.mockRestore()
  })

  it('renders an empty panel when options is not an array', async () => {
    for (const bad of [null, 'abc', { a: 1 }]) {
      const w = mountWithProps(SeeCascader, { options: bad as any })
      await openPanel(w)
      expect(opts(w)).toHaveLength(0)
      expect(w.find('.see-cascader__empty').exists()).toBe(true)
    }
  })

  it('hides null option entries at the root and in children', async () => {
    const w = mountWithProps(SeeCascader, { options: [null, { value: 'a', text: 'A', children: [null, { value: 'a1', text: 'A1' }] }] as any })
    await openPanel(w)
    expect(opts(w)).toHaveLength(1)
    await opts(w)[0].trigger('click')
    await nextTick()
    expect(opts(w)).toHaveLength(1)
    expect(opts(w)[0].text()).toContain('A1')
  })

  it('treats a scalar modelValue as a single level path', async () => {
    const w = mountWithProps(SeeCascader, { options: data, modelValue: 'sh' as any, isClearable: true })
    await nextTick()
    expect(w.find('.see-cascader__trigger-text').text()).toBe('SH')
    expect(w.find('.see-cascader__clear').exists()).toBe(true)
    const n = mountWithProps(SeeCascader, { options: [{ value: 1, text: 'One' }], modelValue: 1 as any })
    await nextTick()
    expect(n.find('.see-cascader__trigger-text').text()).toBe('One')
  })

  it('treats a non-array lazyLoad result as an empty list', async () => {
    const w = mountWithProps(SeeCascader, { options: [{ value: 'a', text: 'A', isLeaf: false }], isLazy: true, lazyLoad: async () => 'abc' as any })
    await openPanel(w)
    await opts(w)[0].trigger('click')
    await new Promise((r) => setTimeout(r, 10))
    await nextTick()
    expect(w.findAll('.see-cascader__tab')).toHaveLength(2)
    expect(w.find('.see-cascader__empty').exists()).toBe(true)
  })
})
