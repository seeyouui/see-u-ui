import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSpace from '../../uni_modules/see-u-ui/components/see-space/see-space.vue'

describe('SeeSpace', () => {
  it('renders slot content with default horizontal middle gap', () => {
    const wrapper = mount(SeeSpace, {
      slots: { default: '<text>A</text><text>B</text>' }
    })
    const root = wrapper.find('.see-space')
    expect(root.exists()).toBe(true)
    expect(root.attributes('role')).toBe('group')
    expect(root.classes()).toContain('see-space--horizontal')
    expect(root.attributes('style') || '').toContain('16rpx')
  })

  it('supports vertical direction and size presets', async () => {
    const wrapper = mount(SeeSpace, {
      props: { direction: 'vertical', size: 'large' },
      slots: { default: '<text>A</text>' }
    })
    expect(wrapper.find('.see-space').classes()).toContain('see-space--vertical')
    expect(wrapper.find('.see-space').attributes('style') || '').toContain('24rpx')
    await wrapper.setProps({ size: 'small' })
    expect(wrapper.find('.see-space').attributes('style') || '').toContain('8rpx')
  })

  it('accepts numeric and custom size', async () => {
    const wrapper = mount(SeeSpace, { props: { size: 32 } })
    expect(wrapper.find('.see-space').attributes('style') || '').toContain('32rpx')
    await wrapper.setProps({ size: '12px' })
    expect(wrapper.find('.see-space').attributes('style') || '').toContain('12px')
  })

  it('applies wrap and fill class modifiers', () => {
    const wrapper = mount(SeeSpace, { props: { wrap: true, fill: true } })
    const root = wrapper.find('.see-space')
    expect(root.classes()).toContain('see-space--wrap')
    expect(root.classes()).toContain('see-space--fill')
  })
})
