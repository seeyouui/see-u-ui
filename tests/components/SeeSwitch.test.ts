import { describe, it, expect } from 'vitest'
import { defineComponent, provide } from 'vue'
import { formKey } from '../../uni_modules/see-u-ui/utils/shared/form-keys'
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

describe('SeeSwitch keyboard and focus', () => {
  it('is focusable and removed from the tab order when disabled or readonly', () => {
    expect(mount(SeeSwitch).attributes('tabindex')).toBe('0')
    expect(mount(SeeSwitch, { props: { isDisabled: true } }).attributes('tabindex')).toBe('-1')
    const r = mount(SeeSwitch, { props: { isReadonly: true } })
    expect(r.attributes('tabindex')).toBe('-1')
    expect(r.attributes('aria-readonly')).toBe('true')
  })

  it('toggles with Enter and Space on H5', async () => {
    const w = mount(SeeSwitch, { props: { modelValue: false } })
    await w.trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')?.[0]).toEqual([true])
    expect(w.emitted('onChange')?.[0]).toEqual([true])
    expect(w.emitted('onClick')?.length).toBe(1)
    await w.setProps({ modelValue: true })
    await w.trigger('keydown', { key: ' ' })
    expect(w.emitted('update:modelValue')?.[1]).toEqual([false])
  })

  it('uses custom active and inactive values from the keyboard', async () => {
    const w = mount(SeeSwitch, { props: { modelValue: 'on', activeValue: 'on', inactiveValue: 'off' } })
    await w.trigger('keydown', { key: 'Spacebar' })
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['off'])
  })

  it('ignores other keys and repeated keydown events', async () => {
    const w = mount(SeeSwitch, { props: { modelValue: false } })
    await w.trigger('keydown', { key: 'a' })
    await w.trigger('keydown', { key: ' ', repeat: true })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('does not toggle from the keyboard when disabled or readonly', async () => {
    const d = mount(SeeSwitch, { props: { isDisabled: true } })
    await d.trigger('keydown', { key: 'Enter' })
    expect(d.emitted('update:modelValue')).toBeUndefined()
    const r = mount(SeeSwitch, { props: { isReadonly: true } })
    await r.trigger('keydown', { key: ' ' })
    expect(r.emitted('update:modelValue')).toBeUndefined()
  })

  it('respects disabled and readonly inherited from a parent form', async () => {
    const Host = defineComponent({
      components: { SeeSwitch },
      props: { disabled: Boolean, readonly: Boolean },
      setup(props) {
        provide(formKey, {
          props: {
            get isDisabled() {
              return props.disabled
            },
            get isReadonly() {
              return props.readonly
            }
          }
        } as any)
      },
      template: '<SeeSwitch />'
    })
    const d = mount(Host, { props: { disabled: true } })
    const ds = d.find('.see-switch')
    expect(ds.attributes('tabindex')).toBe('-1')
    expect(ds.attributes('aria-disabled')).toBe('true')
    await ds.trigger('keydown', { key: 'Enter' })
    await ds.trigger('click')
    expect(d.findComponent(SeeSwitch).emitted('update:modelValue')).toBeUndefined()

    const r = mount(Host, { props: { readonly: true } })
    const rs = r.find('.see-switch')
    expect(rs.attributes('aria-disabled')).toBe('true')
    expect(rs.attributes('tabindex')).toBe('-1')
    await rs.trigger('click')
    expect(r.findComponent(SeeSwitch).emitted('update:modelValue')).toBeUndefined()
  })
})
