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
    await wrapper.setProps({ percentage: 100 })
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

  it('applies fillColor / textColor / textSize', () => {
    const wrapper = mount(SeeCircleProgress, {
      props: {
        percentage: 50,
        fillColor: '#fff7e6',
        textColor: '#e6a23c',
        textSize: '32rpx'
      }
    })
    const inner = wrapper.find('.see-circle-progress__inner')
    const innerStyle = inner.attributes('style') || ''
    // jsdom may normalize hex to rgb()
    expect(innerStyle.includes('#fff7e6') || innerStyle.includes('rgb(255, 247, 230)')).toBe(true)
    const text = wrapper.find('.see-circle-progress__text')
    const textStyle = text.attributes('style') || ''
    expect(textStyle.includes('#e6a23c') || textStyle.includes('rgb(230, 162, 60)')).toBe(true)
    expect(textStyle).toContain('32rpx')
  })

  it('rotates for startPosition and mirrors when counterclockwise', () => {
    const wrapper = mount(SeeCircleProgress, {
      props: { percentage: 40, startPosition: 'right' }
    })
    const outer = wrapper.find('.see-circle-progress__outer')
    expect(outer.attributes('style') || '').toContain('rotate(90deg)')

    const reverse = mount(SeeCircleProgress, {
      props: { percentage: 40, clockwise: false, startPosition: 'bottom' }
    })
    const revOuter = reverse.find('.see-circle-progress__outer')
    const style = revOuter.attributes('style') || ''
    expect(style).toContain('scaleX(-1)')
    expect(style).toContain('rotate(180deg)')
    expect(reverse.find('.see-circle-progress').classes()).toContain('is-reverse')
  })

  it('uses inactive color class', () => {
    const wrapper = mount(SeeCircleProgress, {
      props: { percentage: 60, inactive: true }
    })
    expect(wrapper.find('.see-circle-progress').classes()).toContain('is-inactive')
  })
})
