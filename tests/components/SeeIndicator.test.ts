import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeIndicator from '../../uni_modules/see-u-ui/components/see-indicator/see-indicator.vue'

describe('SeeIndicator', () => {
  it('renders count items with tablist role', () => {
    const wrapper = mount(SeeIndicator, { props: { count: 3, modelValue: 1 } })
    expect(wrapper.find('.see-indicator').attributes('role')).toBe('tablist')
    expect(wrapper.findAll('.see-indicator__item')).toHaveLength(3)
    expect(wrapper.findAll('.see-indicator__item')[1].classes()).toContain('see-indicator__item--active')
  })

  it('emits onClick always and change only when clickable', async () => {
    const locked = mount(SeeIndicator, { props: { count: 3, modelValue: 0, isClickable: false } })
    await locked.findAll('.see-indicator__item')[2].trigger('tap')
    expect(locked.emitted('onClick')?.[0]?.[0]).toBe(2)
    expect(locked.emitted('update:modelValue')).toBeFalsy()

    const open = mount(SeeIndicator, { props: { count: 3, modelValue: 0, isClickable: true } })
    await open.findAll('.see-indicator__item')[2].trigger('tap')
    expect(open.emitted('update:modelValue')?.[0]?.[0]).toBe(2)
    expect(open.emitted('onChange')?.[0]?.[0]).toBe(2)
  })

  it('supports line and number types', () => {
    const line = mount(SeeIndicator, { props: { count: 2, type: 'line' } })
    expect(line.find('.see-indicator').classes()).toContain('see-indicator--line')
    const num = mount(SeeIndicator, { props: { count: 2, type: 'number', modelValue: 0 } })
    expect(num.text()).toContain('1')
    expect(num.text()).toContain('2')
  })

  it('supports vertical direction', () => {
    const wrapper = mount(SeeIndicator, { props: { count: 2, direction: 'vertical' } })
    expect(wrapper.find('.see-indicator').classes()).toContain('see-indicator--vertical')
  })
})
