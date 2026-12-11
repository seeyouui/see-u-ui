import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeColorPicker from '../../uni_modules/see-u-ui/components/see-color-picker/see-color-picker.vue'
import { hsvFromHex, hexFromHsv, parseHex, rgbToHsv } from '../../uni_modules/see-u-ui/components/see-color-picker/color'

describe('color utils', () => {
  it('parses hex and round-trips hsv', () => {
    const rgb = parseHex('#3c9cff')
    expect(rgb).toBeTruthy()
    const hsv = rgbToHsv(rgb!.r, rgb!.g, rgb!.b)
    const hex = hexFromHsv(hsv)
    expect(hex.toLowerCase()).toBe('#3c9cff')
  })

  it('supports alpha hex', () => {
    const hsv = hsvFromHex('#11223380')
    expect(hsv.a).toBeCloseTo(0.5, 1)
    expect(hexFromHsv(hsv, true).toLowerCase()).toMatch(/^#112233/)
  })
})

describe('SeeColorPicker', () => {
  it('renders group role and preview hex', () => {
    const wrapper = mount(SeeColorPicker, { props: { modelValue: '#ee0a24' } })
    expect(wrapper.attributes('role')).toBe('group')
    expect(wrapper.text().toUpperCase()).toContain('EE0A24')
  })

  it('shows alpha bar when enabled', () => {
    const wrapper = mount(SeeColorPicker, { props: { isShowAlpha: true } })
    expect(wrapper.find('.see-color-picker__bar--alpha').exists()).toBe(true)
  })

  it('picks swatch and emits', async () => {
    const wrapper = mount(SeeColorPicker, {
      props: { modelValue: '#000000', swatches: ['#07c160'] }
    })
    await wrapper.find('.see-color-picker__swatch-item').trigger('tap')
    expect(String(wrapper.emitted('update:modelValue')?.[0]?.[0] || '').toLowerCase()).toBe('#07c160')
    expect(wrapper.emitted('onFinish')).toBeTruthy()
  })

  it('respects disabled', () => {
    const wrapper = mount(SeeColorPicker, { props: { isDisabled: true } })
    expect(wrapper.classes()).toContain('see-color-picker--disabled')
  })
})
