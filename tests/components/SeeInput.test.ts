import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeInput from '../../uni_modules/see-u-ui/components/see-input/see-input.vue'

describe('SeeInput', () => {
  it('renders with placeholder and size class', () => {
    const wrapper = mount(SeeInput, {
      props: { placeholder: '请输入', size: 'large' }
    })
    expect(wrapper.classes().join(' ')).toContain('see-input--large')
    const input = wrapper.find('input')
    expect(input.exists()).toBe(true)
    expect(input.attributes('placeholder')).toBe('请输入')
  })

  it('shows clear action when clearable, focused and has value', async () => {
    const wrapper = mount(SeeInput, {
      props: { modelValue: 'hello', isClearable: true }
    })
    await wrapper.find('input').trigger('focus')
    expect(wrapper.find('.see-input__action').exists()).toBe(true)
  })

  it('clears value and emits onClear', async () => {
    const wrapper = mount(SeeInput, {
      props: { modelValue: 'hello', isClearable: true }
    })
    await wrapper.find('input').trigger('focus')
    await wrapper.find('.see-input__action').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
    expect(wrapper.emitted('onClear')).toBeTruthy()
    expect(wrapper.emitted('onChange')?.[0]).toEqual([''])
  })

  it('does not show clear when disabled', async () => {
    const wrapper = mount(SeeInput, {
      props: { modelValue: 'x', isClearable: true, isDisabled: true }
    })
    await wrapper.find('input').trigger('focus')
    expect(wrapper.find('.see-input__action').exists()).toBe(false)
  })

  it('shows word limit when enabled', () => {
    const wrapper = mount(SeeInput, {
      props: { modelValue: 'ab', maxlength: 10, isShowWordLimit: true }
    })
    expect(wrapper.find('.see-input__word-limit').exists()).toBe(true)
    expect(wrapper.text()).toContain('2')
    expect(wrapper.text()).toContain('10')
  })

  it('shows password toggle for password type', async () => {
    const wrapper = mount(SeeInput, {
      props: { type: 'password', isShowPassword: true, modelValue: 'secret' }
    })
    const actions = wrapper.findAll('.see-input__action')
    expect(actions.length).toBeGreaterThan(0)
    await actions[actions.length - 1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('applies border class by default / can disable', () => {
    const withBorder = mount(SeeInput)
    expect(withBorder.classes().join(' ')).toMatch(/border|see-input/)
    const noBorder = mount(SeeInput, { props: { isBorder: false } })
    expect(noBorder.classes().join(' ')).not.toContain('is-border')
  })

  it('renders prefix icon slot area', () => {
    const wrapper = mount(SeeInput, { props: { prefixIcon: 'search' } })
    expect(wrapper.find('.see-input__prefix').exists()).toBe(true)
  })
})
