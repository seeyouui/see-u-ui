import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import SeeCheckbox from '../../uni_modules/see-u-ui/components/see-checkbox/see-checkbox.vue'
import SeeCheckboxGroup from '../../uni_modules/see-u-ui/components/see-checkbox-group/see-checkbox-group.vue'

describe('SeeCheckbox', () => {
  it('renders checkbox role unchecked by default', () => {
    const wrapper = mount(SeeCheckbox)
    expect(wrapper.attributes('role')).toBe('checkbox')
    expect(wrapper.attributes('aria-checked')).toBe('false')
  })

  it('reflects modelValue checked state', () => {
    const wrapper = mount(SeeCheckbox, { props: { modelValue: true } })
    expect(wrapper.attributes('aria-checked')).toBe('true')
    expect(wrapper.classes()).toContain('is-checked')
  })

  it('toggles and emits on click', async () => {
    const wrapper = mount(SeeCheckbox, { props: { modelValue: false } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
    expect(wrapper.emitted('onChange')?.[0]).toEqual([true])
  })

  it('supports indeterminate mixed state', () => {
    const wrapper = mount(SeeCheckbox, { props: { modelValue: false, isIndeterminate: true } })
    expect(wrapper.attributes('aria-checked')).toBe('mixed')
    expect(wrapper.classes()).toContain('is-indeterminate')
  })

  it('does not toggle when disabled', async () => {
    const wrapper = mount(SeeCheckbox, { props: { modelValue: false, isDisabled: true } })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('applies size class', () => {
    const wrapper = mount(SeeCheckbox, { props: { size: 'large' } })
    expect(wrapper.classes()).toContain('see-checkbox--large')
  })
})

describe('SeeCheckboxGroup', () => {
  it('renders group role and syncs child selection', async () => {
    const wrapper = mount(SeeCheckboxGroup, {
      props: { modelValue: ['a'] },
      slots: {
        default: () => [h(SeeCheckbox, { label: 'a' }, () => 'A'), h(SeeCheckbox, { label: 'b' }, () => 'B')]
      }
    })
    expect(wrapper.attributes('role')).toBe('group')
    const items = wrapper.findAllComponents(SeeCheckbox)
    expect(items[0].attributes('aria-checked')).toBe('true')
    expect(items[1].attributes('aria-checked')).toBe('false')
    await items[1].trigger('click')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['a', 'b'])
  })

  it('respects max selection', async () => {
    const wrapper = mount(SeeCheckboxGroup, {
      props: { modelValue: ['a'], max: 1 },
      slots: {
        default: () => [h(SeeCheckbox, { label: 'a' }), h(SeeCheckbox, { label: 'b' })]
      }
    })
    await wrapper.findAllComponents(SeeCheckbox)[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })
})
