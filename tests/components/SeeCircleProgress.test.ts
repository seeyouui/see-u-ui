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

describe('SeeCircleProgress regressions', () => {
  const root = (w: ReturnType<typeof mount>) => w.find('.see-circle-progress')
  const right = (w: ReturnType<typeof mount>) => w.find('.see-circle-progress__bar--right').attributes('style') || ''
  const inner = (w: ReturnType<typeof mount>) => w.find('.see-circle-progress__inner').attributes('style') || ''

  it('shows 0 for a NaN or non-numeric percentage instead of NaN', () => {
    for (const percentage of [NaN, 'abc', null, {}]) {
      const wrapper = mount(SeeCircleProgress, { props: { percentage } as any })
      expect(root(wrapper).attributes('aria-valuenow'), String(percentage)).toBe('0')
      expect(wrapper.text(), String(percentage)).toContain('0%')
      expect(wrapper.text(), String(percentage)).not.toContain('NaN')
    }
    const emitted = mount(SeeCircleProgress, { props: { percentage: NaN } as any })
    for (const call of emitted.emitted('onChange') || []) expect(Number.isNaN(call[0])).toBe(false)
  })

  it('keeps progressbar aria bounds', () => {
    const wrapper = mount(SeeCircleProgress, { props: { percentage: 30 } })
    expect(root(wrapper).attributes('role')).toBe('progressbar')
    expect(root(wrapper).attributes('aria-valuemin')).toBe('0')
    expect(root(wrapper).attributes('aria-valuemax')).toBe('100')
    expect(root(wrapper).attributes('aria-valuenow')).toBe('30')
  })

  it('falls back to max 100 when max is infinite', () => {
    const wrapper = mount(SeeCircleProgress, { props: { percentage: 50, max: Infinity } })
    expect(root(wrapper).attributes('aria-valuenow')).toBe('50')
  })

  it('falls back to the default duration for NaN, infinite, negative or null duration', () => {
    for (const duration of [NaN, Infinity, -Infinity, -1, null]) {
      const wrapper = mount(SeeCircleProgress, { props: { percentage: 50, duration } as any })
      expect(right(wrapper), String(duration)).toContain('transition-duration: 300ms')
    }
    const zero = mount(SeeCircleProgress, { props: { percentage: 50, duration: 0 } })
    expect(right(zero)).toContain('transition-duration: 0ms')
  })

  it('falls back to the default size for invalid, negative, empty or null size and adds px to numbers', () => {
    for (const size of ['abc', '-10rpx', '', null, NaN, -5]) {
      const wrapper = mount(SeeCircleProgress, { props: { percentage: 50, size } as any })
      expect(root(wrapper).attributes('style'), String(size)).toContain('width: 160rpx')
    }
    const num = mount(SeeCircleProgress, { props: { percentage: 50, size: 120 } as any })
    expect(root(num).attributes('style')).toContain('width: 120px')
    const pct = mount(SeeCircleProgress, { props: { percentage: 50, size: '100%' } })
    expect(root(pct).attributes('style')).toContain('width: 100%')
  })

  it('falls back to the default stroke width for invalid, negative or null strokeWidth', () => {
    for (const strokeWidth of ['abc', '-10rpx', '', null]) {
      const wrapper = mount(SeeCircleProgress, { props: { percentage: 50, strokeWidth } as any })
      expect(inner(wrapper), String(strokeWidth)).toContain('inset: 12rpx')
      expect(right(wrapper), String(strokeWidth)).toContain('border-width: 12rpx')
    }
  })

  it('caps a stroke width that is at least half the size so the inner circle stays visible', () => {
    const wrapper = mount(SeeCircleProgress, { props: { percentage: 50, size: '160rpx', strokeWidth: '200rpx' } })
    expect(inner(wrapper)).not.toContain('inset: 200rpx')
    const m = inner(wrapper).match(/inset: ([\d.]+)rpx/)
    expect(m).not.toBeNull()
    expect(Number(m![1])).toBeLessThan(80)
    expect(Number(m![1])).toBeGreaterThan(0)
    const half = mount(SeeCircleProgress, { props: { percentage: 50, size: '160rpx', strokeWidth: '80rpx' } })
    expect(Number((inner(half).match(/inset: ([\d.]+)rpx/) || [])[1])).toBeLessThan(80)
    const ok = mount(SeeCircleProgress, { props: { percentage: 50, size: '160rpx', strokeWidth: '20rpx' } })
    expect(inner(ok)).toContain('inset: 20rpx')
  })

  it('falls back to the normal status color for an unknown status', () => {
    const wrapper = mount(SeeCircleProgress, { props: { percentage: 50, status: 'bogus' } as any })
    expect(right(wrapper)).toContain('border-top-color: var(--see-primary, #2979ff)')
    expect(root(wrapper).classes()).toContain('see-circle-progress--normal')
  })

  it('ignores a non-function format instead of throwing', () => {
    let wrapper: ReturnType<typeof mount> | undefined
    expect(() => {
      wrapper = mount(SeeCircleProgress, { props: { percentage: 50, format: 3 } as any })
    }).not.toThrow()
    expect(wrapper!.text()).toContain('50%')
  })
})
