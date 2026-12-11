import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCircleProgress from '../../uni_modules/see-u-ui/components/see-circle-progress/see-circle-progress.vue'

describe('SeeCircleProgress', () => {
  it('exposes progressbar semantics and percentage text', () => {
    const wrapper = mount(SeeCircleProgress, { props: { percentage: 42 } })
    const root = wrapper.find('.see-circle-progress')
    expect(root.attributes('role')).toBe('progressbar')
    expect(root.attributes('aria-valuenow')).toBe('42')
    expect(wrapper.text()).toContain('42%')
  })

  it('clamps percentage and respects max', async () => {
    const wrapper = mount(SeeCircleProgress, { props: { percentage: 150, max: 100 } })
    expect(wrapper.find('.see-circle-progress').attributes('aria-valuenow')).toBe('100')
    await wrapper.setProps({ percentage: 50, max: 200 })
    expect(wrapper.find('.see-circle-progress').attributes('aria-valuenow')).toBe('25')
  })

  it('applies status class and custom size', () => {
    const wrapper = mount(SeeCircleProgress, {
      props: { percentage: 80, status: 'success', size: '200rpx' }
    })
    expect(wrapper.find('.see-circle-progress').classes()).toContain('see-circle-progress--success')
    expect(wrapper.find('.see-circle-progress').attributes('style') || '').toContain('200rpx')
  })

  it('emits onComplete when reaching 100', async () => {
    const onComplete = vi.fn()
    const wrapper = mount(SeeCircleProgress, {
      props: { percentage: 90, onOnComplete: onComplete }
    })
    // vue emit listener
    await wrapper.setProps({ percentage: 100 })
    // vitest mount listens via onXxx for emit 'onComplete'? use emitted()
    expect(wrapper.emitted('onComplete')?.length || 0).toBeGreaterThanOrEqual(1)
  })

  it('supports text slot', () => {
    const wrapper = mount(SeeCircleProgress, {
      props: { percentage: 70 },
      slots: {
        text: '<text class="slot-text">done</text>'
      }
    })
    expect(wrapper.find('.slot-text').exists()).toBe(true)
  })
})
