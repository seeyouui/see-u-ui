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
