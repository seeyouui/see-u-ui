import { nextTick } from 'vue'
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSortButton from '../../uni_modules/see-u-ui/components/see-sort-button/see-sort-button.vue'

describe('SeeSortButton', () => {
  it('renders button role and none sort by default', () => {
    const wrapper = mount(SeeSortButton, { props: { title: '价格' } })
    expect(wrapper.attributes('role')).toBe('button')
    expect(wrapper.attributes('aria-sort')).toBe('none')
    expect(wrapper.text()).toContain('价格')
  })

  it('cycles empty -> asc -> desc -> empty when allow reset', async () => {
    const wrapper = mount(SeeSortButton, { props: { title: '价格', modelValue: '' } })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['asc'])
    await wrapper.setProps({ modelValue: 'asc' })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual(['desc'])
    await wrapper.setProps({ modelValue: 'desc' })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[2]).toEqual([''])
  })

  it('cycles asc -> desc -> asc when reset disabled', async () => {
    const wrapper = mount(SeeSortButton, {
      props: { title: '销量', modelValue: 'desc', isAllowReset: false }
    })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['asc'])
  })

  it('sets aria-sort for asc/desc', async () => {
    const asc = mount(SeeSortButton, { props: { title: '价格', modelValue: 'asc' } })
    expect(asc.attributes('aria-sort')).toBe('ascending')
    const desc = mount(SeeSortButton, { props: { title: '价格', modelValue: 'desc' } })
    expect(desc.attributes('aria-sort')).toBe('descending')
  })

  it('does not emit when disabled', async () => {
    const wrapper = mount(SeeSortButton, { props: { title: '价格', isDisabled: true } })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('marks active arrow classes', () => {
    const wrapper = mount(SeeSortButton, { props: { title: '价格', modelValue: 'asc' } })
    expect(wrapper.find('.see-sort-button__arrow--up').classes()).toContain('is-active')
    expect(wrapper.classes()).toContain('is-asc')
  })
})

describe('SeeSortButton keyboard, a11y and invalid modelValue', () => {
  const fire = async (w: ReturnType<typeof mount>, k: string, repeat = false) => {
    const ev = new KeyboardEvent('keydown', { key: k, repeat, bubbles: true, cancelable: true })
    w.element.dispatchEvent(ev)
    await nextTick()
    return ev
  }

  it('is focusable and leaves the tab order when disabled', () => {
    expect(mount(SeeSortButton, { props: { title: '价格' } }).attributes('tabindex')).toBe('0')
    expect(mount(SeeSortButton, { props: { title: '价格', isDisabled: true } }).attributes('tabindex')).toBe('-1')
  })

  it('cycles the order with Enter or Space, prevents the default action and ignores repeated keydown', async () => {
    const w = mount(SeeSortButton, { props: { title: '价格', modelValue: '' } })
    await fire(w, ' ', true)
    expect(w.emitted('update:modelValue')).toBeUndefined()
    const ev = await fire(w, ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['asc'])
    await w.setProps({ modelValue: 'asc' })
    await fire(w, 'Enter')
    expect(w.emitted('update:modelValue')?.[1]).toEqual(['desc'])
    expect(w.emitted('onChange')).toHaveLength(2)
  })

  it('ignores keyboard activation when disabled', async () => {
    const w = mount(SeeSortButton, { props: { title: '价格', isDisabled: true } })
    await fire(w, 'Enter')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('onClick')).toBeUndefined()
  })

  it('treats an invalid modelValue as unsorted', async () => {
    for (const bad of ['foo', 'ASC', 1, null]) {
      const w = mount(SeeSortButton, { props: { title: '价格', modelValue: bad } as any })
      expect(w.attributes('aria-sort')).toBe('none')
      expect(w.attributes('aria-label')).toBe('价格，未排序')
      expect(w.classes()).not.toContain('is-active')
      expect(w.attributes('style')).toContain('color: var(--see-main-color)')
      expect(w.find('.see-sort-button__arrow--up').classes()).not.toContain('is-active')
      await w.trigger('tap')
      expect(w.emitted('update:modelValue')?.[0]).toEqual(['asc'])
    }
  })
})
