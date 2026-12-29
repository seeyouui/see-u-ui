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

  it.each(['field', 'getter'])('preserves off-page picks, styling and accessibility with a %s key', async (kind) => {
    const read = vi.fn(() => 0)
    const first = { label: 'Zero', value: 0 }
    if (kind === 'getter') Object.defineProperty(first, 'value', { get: read })
    const observed = new Proxy(first, {
      get(target, key, receiver) {
        if (kind === 'field' && key === 'value') read()
        return Reflect.get(target, key, receiver)
      }
    })
    const options = [observed, { label: 'One', value: 1 }]
    const tag = [7, 0, '1']
    const wrapper = mountFilter({ groups: [groups[0], { ...groups[1], options }], modelValue: { tag } })
    await nextTick()
    read.mockClear()
    qa('.see-filter__option')[0].dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    // Data keys are shared. A getter is evaluated at the key, class and aria bindings.
    expect(read).toHaveBeenCalledTimes(kind === 'field' ? 1 : 3)
    const rows = qa('.see-filter__option').slice(2)
    expect(rows.map((row) => row.getAttribute('aria-pressed'))).toEqual(['true', 'false'])
    rows[1].dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    expect(rows.every((row) => row.classList.contains('see-filter__option--active') && row.getAttribute('aria-pressed') === 'true')).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    q('.see-filter__btn--confirm')?.dispatchEvent(new Event('tap', { bubbles: true }))
    expect(wrapper.emitted('onConfirm')?.[0]).toEqual([{ brand: 'a', tag: [7, 0, '1', 1] }])
    expect(tag).toEqual([7, 0, '1'])
    wrapper.unmount()
  })

  it('reads a live option key for each binding and propagates errors from later reads', async () => {
    const error = new Error('key is no longer available')
    let invalidate = false
    let reads = 0
    const option = {
      label: 'Live',
      get value() {
        if (invalidate && ++reads === 2) throw error
        return 'hot'
      }
    }
    const errors = vi.fn()
    const wrapper = mount(SeeFilter, {
      props: { show: true, groups: [groups[0], { ...groups[1], options: [option] }] },
      global: { config: { errorHandler: errors } },
      attachTo: document.body
    })
    await nextTick()
    expect(errors).not.toHaveBeenCalled()
    invalidate = true
    qa('.see-filter__option')[0].dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    expect(errors.mock.calls[0]?.[0]).toBe(error)
    wrapper.unmount()
  })

  it('checks indexed options even when the array subclass has a custom iterator', async () => {
    class Options extends Array<FilterGroup['options'][number]> {
      [Symbol.iterator]() {
        return [].values()
      }
    }
    const options = new Options(...groups[1].options)
    const wrapper = mountFilter({ groups: [{ ...groups[1], options }], modelValue: { tag: ['hot'] } })
    await nextTick()
    expect(qa('.see-filter__option').map((row) => row.getAttribute('aria-pressed'))).toEqual(['true', 'false'])
    wrapper.unmount()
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

describe('SeeFilter keyboard, a11y and data edge cases', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  const fire = async (el: Element, k: string, repeat = false) => {
    const ev = new KeyboardEvent('keydown', { key: k, repeat, bubbles: true, cancelable: true })
    el.dispatchEvent(ev)
    await nextTick()
    return ev
  }

  it('makes the close button, enabled options, reset and confirm focusable and removes disabled options from the tab order', async () => {
    const w = mountFilter()
    await nextTick()
    expect(q('.see-filter__close')?.getAttribute('tabindex')).toBe('0')
    expect(qa('.see-filter__option').map((o) => o.getAttribute('tabindex'))).toEqual(['0', '0', '0', '-1'])
    expect(q('.see-filter__btn--reset')?.getAttribute('tabindex')).toBe('0')
    expect(q('.see-filter__btn--confirm')?.getAttribute('tabindex')).toBe('0')
    w.unmount()
  })

  it('toggles options and activates reset, confirm and close with Enter or Space, and ignores repeated keydown', async () => {
    const w = mountFilter()
    await nextTick()
    const opt = qa('.see-filter__option')[0]
    await fire(opt, ' ', true)
    expect(opt.classList.contains('see-filter__option--active')).toBe(false)
    const ev = await fire(opt, ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(qa('.see-filter__option')[0].classList.contains('see-filter__option--active')).toBe(true)
    await fire(qa('.see-filter__option')[2], 'Enter')
    await fire(q('.see-filter__btn--reset') as Element, 'Enter')
    expect(w.emitted('onReset')?.[0]).toEqual([{ brand: null, tag: [] }])
    await fire(qa('.see-filter__option')[1], 'Enter')
    await fire(q('.see-filter__btn--confirm') as Element, ' ')
    expect(w.emitted('onConfirm')?.[0]).toEqual([{ brand: 'b', tag: [] }])
    expect(w.emitted('update:show')?.some((e) => e[0] === false)).toBe(true)
    await fire(q('.see-filter__close') as Element, 'Enter')
    expect(w.emitted('update:show')?.filter((e) => e[0] === false)).toHaveLength(2)
    w.unmount()
  })

  it('closes the panel with Escape', async () => {
    const w = mountFilter()
    await nextTick()
    await fire(qa('.see-filter__option')[0], 'Escape')
    expect(w.emitted('update:show')?.some((e) => e[0] === false)).toBe(true)
    w.unmount()
  })

  it('renders safely when groups is not an array or contains null groups, and when options is not an array or contains null options', async () => {
    for (const bad of [null, 'abc', { a: 1 }]) {
      const w = mountFilter({ groups: bad })
      await nextTick()
      expect(qa('.see-filter__group')).toHaveLength(0)
      q('.see-filter__btn--confirm')?.dispatchEvent(new Event('tap', { bubbles: true }))
      await nextTick()
      expect(w.emitted('onConfirm')?.[0]).toEqual([{}])
      w.unmount()
      document.body.innerHTML = ''
    }
    const w = mountFilter({
      groups: [null, { name: 'brand', title: 'Brand', options: [null, { label: 'A', value: 'a' }] }, { name: 'x', title: 'X', options: 'ab' }]
    })
    await nextTick()
    expect(qa('.see-filter__group')).toHaveLength(2)
    expect(qa('.see-filter__option').map((o) => o.textContent?.trim())).toEqual(['A'])
    w.unmount()
  })

  it('normalizes mismatched single and multiple values', async () => {
    const w = mountFilter({ modelValue: { brand: ['b', 'a'], tag: 'hot' } })
    await nextTick()
    const active = () => qa('.see-filter__option').map((o) => o.classList.contains('see-filter__option--active'))
    expect(active()).toEqual([false, true, true, false])
    qa('.see-filter__option')[0].dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    q('.see-filter__btn--confirm')?.dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    expect(w.emitted('onConfirm')?.[0]).toEqual([{ brand: 'a', tag: ['hot'] }])
    w.unmount()
  })
})
