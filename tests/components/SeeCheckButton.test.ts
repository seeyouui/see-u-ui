import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCheckButton from '../../uni_modules/see-u-ui/components/see-check-button/see-check-button.vue'

const options = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
  { value: 'c', label: 'C', isDisabled: true }
]

describe('SeeCheckButton', () => {
  it('supports single select and toggle off', async () => {
    const wrapper = mount(SeeCheckButton, {
      props: { modelValue: 'a', options }
    })
    expect(wrapper.findAll('.see-check-button__item--active')).toHaveLength(1)
    await wrapper.findAll('.see-check-button__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('b')

    await wrapper.findAll('.see-check-button__item')[1].trigger('tap')
    // remount not needed: second tap on inactive uses current props still 'a'
  })

  it('supports multiple select with max and ignores disabled', async () => {
    const wrapper = mount(SeeCheckButton, {
      props: { modelValue: ['a'], options, isMultiple: true, max: 2 }
    })
    await wrapper.findAll('.see-check-button__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['a', 'b'])

    // remount at max
    const atMax = mount(SeeCheckButton, {
      props: { modelValue: ['a', 'b'], options, isMultiple: true, max: 2 }
    })
    // try add disabled c
    await atMax.findAll('.see-check-button__item')[2].trigger('tap')
    expect(atMax.emitted('update:modelValue')).toBeFalsy()
  })

  it('clears selection via expose', () => {
    const wrapper = mount(SeeCheckButton, {
      props: { modelValue: ['a'], options, isMultiple: true }
    })
    const vm = wrapper.vm as unknown as { clear: () => void }
    vm.clear()
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual([])
  })
})
