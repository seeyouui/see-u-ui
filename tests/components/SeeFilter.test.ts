import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeFilter from '../../uni_modules/see-u-ui/components/see-filter/see-filter.vue'
import type { FilterGroup } from '../../uni_modules/see-u-ui/components/see-filter/type'

const groups: FilterGroup[] = [
  {
    name: 'brand',
    title: 'Brand',
    type: 'single',
    options: [
      { label: 'A', value: 'a' },
      { label: 'B', value: 'b' }
    ]
  },
  {
    name: 'tag',
    title: 'Tag',
    type: 'multiple',
    options: [
      { label: 'Hot', value: 'hot' },
      { label: 'New', value: 'new', isDisabled: true }
    ]
  }
]

const mountFilter = (props: Record<string, unknown> = {}) =>
  mount(SeeFilter, {
    props: { show: true, groups, ...props },
    attachTo: document.body
  })

const q = (sel: string) => document.body.querySelector(sel) as HTMLElement | null
const qa = (sel: string) => Array.from(document.body.querySelectorAll(sel)) as HTMLElement[]

describe('SeeFilter', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders groups when shown', async () => {
    mountFilter({ title: 'Filter' })
    await nextTick()
    vi.runAllTimers()
    await nextTick()
    const root = q('.see-filter')
    expect(root).toBeTruthy()
    expect(root?.getAttribute('role')).toBe('dialog')
    expect(root?.textContent).toContain('Brand')
    expect(root?.textContent).toContain('Tag')
    expect(root?.textContent).toContain('Filter')
  })

  it('toggles single select and confirms values', async () => {
    const wrapper = mountFilter()
    await nextTick()
    vi.runAllTimers()
    await nextTick()
    const options = qa('.see-filter__option')
    expect(options.length).toBe(4)
    options[0].dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    expect(options[0].className).toContain('see-filter__option--active')
    q('.see-filter__btn--confirm')?.dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('onConfirm')?.[0]?.[0]).toMatchObject({ brand: 'a', tag: [] })
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toMatchObject({ brand: 'a' })
    expect(wrapper.emitted('update:show')?.at(-1)?.[0]).toBe(false)
  })

  it('supports multiple select', async () => {
    const wrapper = mountFilter()
    await nextTick()
    vi.runAllTimers()
    await nextTick()
    const options = qa('.see-filter__option')
    options[2].dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    expect(options[2].className).toContain('see-filter__option--active')
    q('.see-filter__btn--confirm')?.dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('onConfirm')?.[0]?.[0]).toMatchObject({ tag: ['hot'] })
  })

  it('ignores disabled options', async () => {
    mountFilter()
    await nextTick()
    vi.runAllTimers()
    await nextTick()
    const disabled = qa('.see-filter__option')[3]
    disabled.dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    expect(disabled.className).toContain('see-filter__option--disabled')
    expect(disabled.className).not.toContain('see-filter__option--active')
  })

  it('reset clears draft and emits onReset', async () => {
    const wrapper = mountFilter({ modelValue: { brand: 'b', tag: ['hot'] } })
    await nextTick()
    vi.runAllTimers()
    await nextTick()
    expect(qa('.see-filter__option--active').length).toBeGreaterThan(0)
    q('.see-filter__btn--reset')?.dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('onReset')?.[0]?.[0]).toMatchObject({ brand: null, tag: [] })
    expect(qa('.see-filter__option--active').length).toBe(0)
  })

  it('expose open/close/reset', async () => {
    const wrapper = mount(SeeFilter, {
      props: { show: false, groups },
      attachTo: document.body
    })
    const vm = wrapper.vm as unknown as { open: () => void; close: () => void; reset: () => void }
    vm.open()
    expect(wrapper.emitted('update:show')?.[0]?.[0]).toBe(true)
    vm.close()
    expect(wrapper.emitted('update:show')?.at(-1)?.[0]).toBe(false)
    expect(typeof vm.reset).toBe('function')
  })

  it('re-syncs draft when opening with modelValue', async () => {
    const wrapper = mount(SeeFilter, {
      props: { show: false, groups, modelValue: { brand: 'a', tag: [] } },
      attachTo: document.body
    })
    await wrapper.setProps({ show: true })
    await nextTick()
    vi.runAllTimers()
    await nextTick()
    expect(qa('.see-filter__option--active').length).toBe(1)
  })
})
