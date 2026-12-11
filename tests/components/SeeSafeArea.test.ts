import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSafeArea from '../../uni_modules/see-u-ui/components/see-safe-area/see-safe-area.vue'

describe('SeeSafeArea', () => {
  it('defaults to bottom position class', () => {
    const wrapper = mount(SeeSafeArea)
    expect(wrapper.classes()).toContain('see-safe-area--bottom')
  })

  it('applies top-bottom class', () => {
    const wrapper = mount(SeeSafeArea, { props: { position: 'top-bottom' } })
    expect(wrapper.classes()).toContain('see-safe-area--top-bottom')
  })

  it('applies all class', () => {
    const wrapper = mount(SeeSafeArea, { props: { position: 'all' } })
    expect(wrapper.classes()).toContain('see-safe-area--all')
  })

  it('disables insets when isEnabled false', () => {
    const wrapper = mount(SeeSafeArea, { props: { isEnabled: false } })
    expect(wrapper.classes()).toContain('see-safe-area--disabled')
    expect(wrapper.classes()).not.toContain('see-safe-area--bottom')
  })

  it('sets offset css var', () => {
    const wrapper = mount(SeeSafeArea, { props: { offset: '12px' } })
    expect(wrapper.attributes('style') || '').toContain('--see-safe-area-offset')
  })

  it('renders slot and emits onClick', async () => {
    const wrapper = mount(SeeSafeArea, {
      slots: { default: '<text class="slot">hi</text>' }
    })
    expect(wrapper.find('.slot').exists()).toBe(true)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })
})
