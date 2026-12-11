import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePasswordInput from '../../uni_modules/see-u-ui/components/see-password-input/see-password-input.vue'

describe('SeePasswordInput', () => {
  it('renders with group role and wraps SeeCode', () => {
    const wrapper = mount(SeePasswordInput, {
      props: { modelValue: '' }
    })
    expect(wrapper.find('.see-password-input').attributes('role')).toBe('group')
    expect(wrapper.findComponent({ name: 'SeeCode' }).exists()).toBe(true)
  })

  it('defaults isMask and length via SeeCode props', () => {
    const wrapper = mount(SeePasswordInput, {
      props: { modelValue: '12' }
    })
    const code = wrapper.findComponent({ name: 'SeeCode' })
    expect(code.props('isMask')).toBe(true)
    expect(code.props('length')).toBe(6)
    expect(code.props('keyboard')).toBe('number')
  })

  it('forwards update:modelValue from SeeCode', async () => {
    const wrapper = mount(SeePasswordInput, {
      props: { modelValue: '' }
    })
    const code = wrapper.findComponent({ name: 'SeeCode' })
    await code.vm.$emit('update:modelValue', '123456')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['123456'])
  })

  it('allows plain text when isMask false', () => {
    const wrapper = mount(SeePasswordInput, {
      props: { modelValue: '', isMask: false }
    })
    expect(wrapper.findComponent({ name: 'SeeCode' }).props('isMask')).toBe(false)
  })
})
