import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCode from '../../uni_modules/see-u-ui/components/see-code/see-code.vue'

describe('SeeCode', () => {
  it('renders length cells', () => {
    const wrapper = mount(SeeCode, { props: { length: 4 } })
    expect(wrapper.findAll('.see-code__cell')).toHaveLength(4)
  })

  it('shows digits from modelValue', () => {
    const wrapper = mount(SeeCode, { props: { modelValue: '12', length: 4 } })
    expect(wrapper.text()).toContain('1')
    expect(wrapper.text()).toContain('2')
  })

  it('masks digits when isMask', () => {
    const wrapper = mount(SeeCode, { props: { modelValue: '12', length: 4, isMask: true } })
    expect(wrapper.findAll('.see-code__dot').length).toBe(2)
  })

  it('emits change and complete on input', async () => {
    const wrapper = mount(SeeCode, { props: { modelValue: '', length: 4, keyboard: 'number' } })
    const input = wrapper.find('.see-code__hidden-input')
    await input.trigger('input', { detail: { value: '1234' } })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['1234'])
    expect(wrapper.emitted('onChange')?.[0]).toEqual(['1234'])
    expect(wrapper.emitted('onComplete')?.[0]).toEqual(['1234'])
  })

  it('filters non-digits for number keyboard', async () => {
    const wrapper = mount(SeeCode, { props: { modelValue: '', length: 4, keyboard: 'number' } })
    await wrapper.find('.see-code__hidden-input').trigger('input', { detail: { value: '12ab' } })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['12'])
  })

  it('does not accept input when disabled', async () => {
    const wrapper = mount(SeeCode, { props: { modelValue: '', length: 4, isDisabled: true } })
    await wrapper.find('.see-code__hidden-input').trigger('input', { detail: { value: '1' } })
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('exposes focus/getValue/isDisabled', () => {
    const wrapper = mount(SeeCode, { props: { modelValue: '9', length: 4, isDisabled: true } })
    const vm = wrapper.vm as unknown as { focus: () => void; getValue: () => string; isDisabled: () => boolean }
    expect(vm.getValue()).toBe('9')
    expect(vm.isDisabled()).toBe(true)
    expect(typeof vm.focus).toBe('function')
  })

  it('applies type class', () => {
    const wrapper = mount(SeeCode, { props: { type: 'line' } })
    expect(wrapper.classes().join(' ')).toContain('line')
  })
})
