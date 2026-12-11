import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSlider from '../../uni_modules/see-u-ui/components/see-slider/see-slider.vue'

describe('SeeSlider', () => {
  it('renders a single slider thumb by default', () => {
    const wrapper = mount(SeeSlider, { props: { modelValue: 30 } })
    const thumbs = wrapper.findAll('[role="slider"]')
    expect(thumbs).toHaveLength(1)
    expect(thumbs[0].attributes('aria-valuenow')).toBe('30')
    expect(thumbs[0].attributes('aria-valuemin')).toBe('0')
    expect(thumbs[0].attributes('aria-valuemax')).toBe('100')
  })

  it('supports custom min / max', () => {
    const wrapper = mount(SeeSlider, { props: { modelValue: 5, min: 0, max: 10 } })
    const thumb = wrapper.find('[role="slider"]')
    expect(thumb.attributes('aria-valuemin')).toBe('0')
    expect(thumb.attributes('aria-valuemax')).toBe('10')
    expect(thumb.attributes('aria-valuenow')).toBe('5')
  })

  it('renders two thumbs in range mode', () => {
    const wrapper = mount(SeeSlider, { props: { modelValue: [20, 80], isRange: true } })
    const thumbs = wrapper.findAll('[role="slider"]')
    expect(thumbs).toHaveLength(2)
    expect(thumbs[0].attributes('aria-valuenow')).toBe('20')
    expect(thumbs[0].attributes('aria-label')).toBe('最小值')
    expect(thumbs[1].attributes('aria-valuenow')).toBe('80')
    expect(thumbs[1].attributes('aria-label')).toBe('最大值')
  })

  it('marks disabled via aria-disabled', () => {
    const wrapper = mount(SeeSlider, { props: { modelValue: 10, isDisabled: true } })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    expect(wrapper.find('[role="slider"]').attributes('aria-disabled')).toBe('true')
  })

  it('marks readonly via aria-disabled', () => {
    const wrapper = mount(SeeSlider, { props: { modelValue: 10, isReadonly: true } })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })

  it('applies vertical class', () => {
    const wrapper = mount(SeeSlider, { props: { modelValue: 10, isVertical: true } })
    expect(wrapper.classes().some((c) => c.includes('vertical'))).toBe(true)
  })

  it('shows value text when isShowValue and range', () => {
    const wrapper = mount(SeeSlider, {
      props: { modelValue: [10, 90], isRange: true, isShowValue: true }
    })
    expect(wrapper.text()).toContain('10')
    expect(wrapper.text()).toContain('90')
  })
})
