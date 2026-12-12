import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeConfig from '../../uni_modules/see-u-ui/components/see-config/see-config.vue'

describe('SeeConfig', () => {
  it('renders default slot content', () => {
    const wrapper = mount(SeeConfig, {
      slots: { default: () => 'child' }
    })
    expect(wrapper.text()).toContain('child')
  })

  it('has see-config root class on H5', () => {
    const wrapper = mount(SeeConfig, {
      slots: { default: () => 'x' }
    })
    expect(wrapper.find('.see-config').exists()).toBe(true)
  })

  it('does not show MP-only skeleton mask on H5 by default', () => {
    const wrapper = mount(SeeConfig, {
      slots: { default: () => 'x' }
    })
    expect(wrapper.find('.see-config__skeleton-mask').exists()).toBe(false)
  })

  it('wraps multiple children without crashing', () => {
    const wrapper = mount(SeeConfig, {
      slots: {
        default: '<view class="a">A</view><view class="b">B</view>'
      }
    })
    expect(wrapper.text()).toContain('A')
    expect(wrapper.text()).toContain('B')
  })
})
