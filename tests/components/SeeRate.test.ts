import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeRate from '../../uni_modules/see-u-ui/components/see-rate/see-rate.vue'

describe('SeeRate', () => {
  it('renders slider role and stars', () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 3, count: 5 } })
    expect(wrapper.attributes('role')).toBe('slider')
    expect(wrapper.findAll('.see-rate__item')).toHaveLength(5)
  })

  it('emits onChange when star clicked', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 0, count: 5 } })
    const rights = wrapper.findAll('.see-rate__half--right')
    await rights[2].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(3)
    expect(wrapper.emitted('onChange')?.[0]?.[0]).toBe(3)
  })

  it('supports half star', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 0, allowHalf: true, count: 5 } })
    const lefts = wrapper.findAll('.see-rate__half--left')
    await lefts[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(1.5)
  })

  it('does not emit when disabled', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 2, isDisabled: true } })
    await wrapper.findAll('.see-rate__half--right')[3].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('does not emit when readonly', async () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 2, isReadonly: true } })
    await wrapper.findAll('.see-rate__half--right')[3].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('sets aria-valuenow', () => {
    const wrapper = mount(SeeRate, { props: { modelValue: 4, count: 5 } })
    expect(wrapper.attributes('aria-valuenow') || wrapper.attributes('aria-valuetext')).toBeTruthy()
  })
})
