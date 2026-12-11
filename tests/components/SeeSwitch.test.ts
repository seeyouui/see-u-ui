import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSwitch from '../../uni_modules/see-u-ui/components/see-switch/see-switch.vue'

describe('SeeSwitch', () => {
  it('renders switch role and unchecked by default', () => {
    const wrapper = mount(SeeSwitch)
    expect(wrapper.attributes('role')).toBe('switch')
    expect(wrapper.attributes('aria-checked')).toBe('false')
  })

  it('reflects modelValue active state', () => {
    const wrapper = mount(SeeSwitch, { props: { modelValue: true } })
    expect(wrapper.attributes('aria-checked')).toBe('true')
    expect(wrapper.classes()).toContain('is-active')
  })

  it('toggles and emits update:modelValue / onChange on click', async () => {
    const wrapper = mount(SeeSwitch, { props: { modelValue: false } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
    expect(wrapper.emitted('onChange')?.[0]).toEqual([true])
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })

  it('supports custom activeValue / inactiveValue', async () => {
    const wrapper = mount(SeeSwitch, {
      props: { modelValue: 'off', activeValue: 'on', inactiveValue: 'off' }
    })
    expect(wrapper.attributes('aria-checked')).toBe('false')
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['on'])
  })

  it('does not toggle when disabled', async () => {
    const wrapper = mount(SeeSwitch, { props: { modelValue: false, isDisabled: true } })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('does not toggle when readonly', async () => {
    const wrapper = mount(SeeSwitch, { props: { modelValue: false, isReadonly: true } })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('applies size class', () => {
    const wrapper = mount(SeeSwitch, { props: { size: 'large' } })
    expect(wrapper.classes()).toContain('see-switch--large')
  })

  it('exposes isActive / isDisabled', () => {
    const wrapper = mount(SeeSwitch, { props: { modelValue: true, isDisabled: true } })
    const vm = wrapper.vm as unknown as { isActive: () => boolean; isDisabled: () => boolean }
    expect(vm.isActive()).toBe(true)
    expect(vm.isDisabled()).toBe(true)
  })
})
