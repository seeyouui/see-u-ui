import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeNumberBox from '../../uni_modules/see-u-ui/components/see-number-box/see-number-box.vue'

describe('SeeNumberBox', () => {
  it('renders minus/plus controls', () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 1 } })
    expect(wrapper.find('.see-number-box__minus').exists()).toBe(true)
    expect(wrapper.find('.see-number-box__plus').exists()).toBe(true)
  })

  it('increments on plus click', async () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 1, step: 1 } })
    await wrapper.find('.see-number-box__plus').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2])
    expect(wrapper.emitted('onPlus')).toBeTruthy()
  })

  it('decrements on minus click', async () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 2, step: 1 } })
    await wrapper.find('.see-number-box__minus').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([1])
    expect(wrapper.emitted('onMinus')).toBeTruthy()
  })

  it('emits onOverlimit when step would exceed max', async () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 4, step: 2, max: 5 } })
    await wrapper.find('.see-number-box__plus').trigger('click')
    expect(wrapper.emitted('onOverlimit')).toBeTruthy()
  })

  it('does not change when disabled', async () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 1, isDisabled: true } })
    await wrapper.find('.see-number-box__plus').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('applies size class', () => {
    const wrapper = mount(SeeNumberBox, { props: { size: 'large' } })
    expect(wrapper.classes().some((c) => c.includes('large'))).toBe(true)
  })
})
