import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import SeeRadio from '../../uni_modules/see-u-ui/components/see-radio/see-radio.vue'
import SeeRadioGroup from '../../uni_modules/see-u-ui/components/see-radio-group/see-radio-group.vue'

describe('SeeRadio', () => {
  it('renders radio role', () => {
    const wrapper = mount(SeeRadio, { props: { label: 'x' } })
    expect(wrapper.attributes('role')).toBe('radio')
    expect(wrapper.attributes('aria-checked')).toBe('false')
  })

  it('checks when modelValue matches label', () => {
    const wrapper = mount(SeeRadio, { props: { label: 'on', modelValue: 'on' } })
    expect(wrapper.attributes('aria-checked')).toBe('true')
    expect(wrapper.classes()).toContain('is-checked')
  })

  it('emits update when used standalone', async () => {
    const wrapper = mount(SeeRadio, { props: { label: 'a', modelValue: '' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['a'])
    expect(wrapper.emitted('onChange')?.[0]).toEqual(['a'])
  })

  it('does not select when disabled', async () => {
    const wrapper = mount(SeeRadio, { props: { label: 'a', isDisabled: true } })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('applies size class', () => {
    const wrapper = mount(SeeRadio, { props: { label: 's', size: 'small' } })
    expect(wrapper.classes()).toContain('see-radio--small')
  })
})

describe('SeeRadioGroup', () => {
  it('renders radiogroup and updates selection', async () => {
    const wrapper = mount(SeeRadioGroup, {
      props: { modelValue: 'a' },
      slots: {
        default: () => [h(SeeRadio, { label: 'a' }, () => 'A'), h(SeeRadio, { label: 'b' }, () => 'B')]
      }
    })
    expect(wrapper.attributes('role')).toBe('radiogroup')
    const items = wrapper.findAllComponents(SeeRadio)
    expect(items[0].attributes('aria-checked')).toBe('true')
    await items[1].trigger('click')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['b'])
    expect(wrapper.emitted('onChange')?.[0]).toEqual(['b'])
  })

  it('disables children when group disabled', async () => {
    const wrapper = mount(SeeRadioGroup, {
      props: { modelValue: 'a', isDisabled: true },
      slots: {
        default: () => [h(SeeRadio, { label: 'a' }), h(SeeRadio, { label: 'b' })]
      }
    })
    await wrapper.findAllComponents(SeeRadio)[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })
})
