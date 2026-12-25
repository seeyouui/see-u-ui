import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCountDown from '@/uni_modules/see-u-ui/components/see-count-down/see-count-down.vue'

describe('SeeCountDown', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('renders default formatted countdown', () => {
    const wrapper = mount(SeeCountDown, { props: { time: 3661000, autoStart: false } })
    expect(wrapper.text()).toContain('01:01:01')
  })

  it('renders custom slot data', () => {
    const wrapper = mount(SeeCountDown, {
      props: { time: 61000, autoStart: false },
      slots: { default: '<template #default="scope"><text class="slot-count">{{ scope.minutes }}m{{ scope.seconds }}s</text></template>' }
    })
    expect(wrapper.find('.slot-count').text()).toBe('1m1s')
  })

  it('emits start, pause, reset and finish events through exposed methods', () => {
    const wrapper = mount(SeeCountDown, { props: { time: 1000, autoStart: false } })
    const vm = wrapper.vm as unknown as { start: () => void; pause: () => void; reset: (time?: number) => void; finish: () => void }

    vm.start()
    expect(wrapper.emitted('onStart')).toBeTruthy()

    vm.pause()
    expect(wrapper.emitted('onPause')).toBeTruthy()

    vm.reset(2000)
    expect(wrapper.emitted('onReset')).toBeTruthy()

    vm.finish()
    expect(wrapper.emitted('onFinish')).toBeTruthy()
  })

  it('auto starts and finishes', () => {
    const wrapper = mount(SeeCountDown, { props: { time: 1000, autoStart: true } })
    vi.advanceTimersByTime(1000)
    expect(wrapper.emitted('onFinish')).toBeTruthy()
  })

  it('exposes timer a11y attributes', () => {
    const wrapper = mount(SeeCountDown, {
      props: { time: 61000, autoStart: false, ariaLabel: '支付剩余时间' }
    })
    expect(wrapper.attributes('role')).toBe('timer')
    expect(wrapper.attributes('aria-label')).toBe('支付剩余时间')
    expect(wrapper.attributes('aria-live')).toBe('off')
    expect(wrapper.attributes('aria-atomic')).toBe('true')
  })

  it('falls back aria-label to formatted text', () => {
    const wrapper = mount(SeeCountDown, { props: { time: 61000, autoStart: false } })
    expect(wrapper.attributes('aria-label')).toContain('00:01:01')
  })
})

// ==================== 回归：无效时长、运行中更新 time、格式占位符 ====================

describe('SeeCountDown regressions (invalid time and lifecycle)', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('shows 00:00:00 instead of NaN for NaN, infinite, negative or non-numeric time', () => {
    for (const time of [NaN, Infinity, -Infinity, -1000, 'abc']) {
      const wrapper = mount(SeeCountDown, { props: { time, autoStart: false } as never })
      expect(wrapper.text(), String(time)).toBe('00:00:00')
      wrapper.unmount()
    }
    const end = mount(SeeCountDown, { props: { endTime: NaN, autoStart: false } })
    expect(end.text()).toBe('00:00:00')
    end.unmount()
  })

  it('treats NaN passed to reset as 0', async () => {
    const wrapper = mount(SeeCountDown, { props: { time: 10000, autoStart: false } })
    ;(wrapper.vm as unknown as { reset: (t?: number) => void }).reset(NaN)
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toBe('00:00:00')
    wrapper.unmount()
  })

  it('keeps running after the time prop changes while running and finishes once', async () => {
    const wrapper = mount(SeeCountDown, { props: { time: 10000 } })
    vi.advanceTimersByTime(2000)
    await wrapper.setProps({ time: 5000 })
    expect(wrapper.text()).toBe('00:00:05')
    expect(vi.getTimerCount()).toBe(1)
    vi.advanceTimersByTime(1000)
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toBe('00:00:04')
    vi.advanceTimersByTime(5000)
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toBe('00:00:00')
    expect(wrapper.emitted('onFinish')).toHaveLength(1)
    expect(vi.getTimerCount()).toBe(0)
    wrapper.unmount()
  })

  it('stays paused after the time prop changes while paused', async () => {
    const wrapper = mount(SeeCountDown, { props: { time: 10000 } })
    vi.advanceTimersByTime(2000)
    ;(wrapper.vm as unknown as { pause: () => void }).pause()
    await wrapper.setProps({ time: 5000 })
    vi.advanceTimersByTime(1000)
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toBe('00:00:05')
    expect(vi.getTimerCount()).toBe(0)
    wrapper.unmount()
  })

  it('does not start after the time prop changes when it was never started', async () => {
    const wrapper = mount(SeeCountDown, { props: { time: 10000, autoStart: false } })
    await wrapper.setProps({ time: 5000 })
    expect(vi.getTimerCount()).toBe(0)
    wrapper.unmount()
  })

  it('clears the timer on unmount and never runs duplicate timers', () => {
    const wrapper = mount(SeeCountDown, { props: { time: 10000 } })
    const vm = wrapper.vm as unknown as { start: () => void }
    vm.start()
    vm.start()
    expect(vi.getTimerCount()).toBe(1)
    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('formats repeated tokens such as sss and SS as whole tokens', () => {
    const sss = mount(SeeCountDown, { props: { time: 90061001, autoStart: false, format: 'sss', millisecond: true } })
    expect(sss.text()).toBe('sss')
    const ss = mount(SeeCountDown, { props: { time: 90061001, autoStart: false, format: 'mm:ss:SS', millisecond: true } })
    expect(ss.text()).toBe('01:01:00')
    const doc = mount(SeeCountDown, { props: { time: 90061001, autoStart: false, format: 'DD天HH时mm分ss秒 SSS' } })
    expect(doc.text()).toBe('01天01时01分01秒 001')
  })
})
