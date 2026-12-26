/**
 * SeeCountDown 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、start / pause / reset、卸载清理、无效 time、运行中 / 暂停时更新 time、
 * onFinish 只触发一次与格式占位符
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCountDown from '@/uni_modules/see-u-ui/components/see-count-down/see-count-down.vue'

type VM = { start: () => void; pause: () => void; reset: (t?: number) => void; finish: () => void }

describe('SeeCountDown (MP-WEIXIN)', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('渲染默认格式并暴露 timer 无障碍属性', () => {
    const w = mount(SeeCountDown, { props: { time: 3661000, autoStart: false } })
    expect(w.text()).toBe('01:01:01')
    expect(w.attributes('role')).toBe('timer')
  })

  it('向默认插槽传入完整的剩余时间和格式化文本', () => {
    const w = mount(SeeCountDown, {
      props: { time: 93784567, autoStart: false, showDays: true, millisecond: true },
      slots: {
        default:
          '<template #default="s">{{ s.days }}/{{ s.hours }}/{{ s.minutes }}/{{ s.seconds }}/{{ s.milliseconds }}/{{ s.total }}/{{ s.formatted }}</template>'
      }
    })
    expect(w.text()).toBe('1/2/3/4/567/93784567/01:02:03:04.567')
    w.unmount()
  })

  it('start / pause / reset 控制计时，卸载后清除定时器', async () => {
    const w = mount(SeeCountDown, { props: { time: 10000, autoStart: false } })
    const vm = w.vm as unknown as VM
    vm.start()
    vi.advanceTimersByTime(2000)
    await w.vm.$nextTick()
    expect(w.text()).toBe('00:00:08')
    vm.pause()
    vi.advanceTimersByTime(2000)
    await w.vm.$nextTick()
    expect(w.text()).toBe('00:00:08')
    vm.reset(5000)
    await w.vm.$nextTick()
    expect(w.text()).toBe('00:00:05')
    vm.start()
    expect(vi.getTimerCount()).toBe(1)
    w.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('自动开始并在结束时只触发一次 onFinish', async () => {
    const w = mount(SeeCountDown, { props: { time: 1000 } })
    vi.advanceTimersByTime(2000)
    await w.vm.$nextTick()
    expect(w.emitted('onFinish')).toHaveLength(1)
    ;(w.vm as unknown as VM).finish()
    expect(w.emitted('onFinish')).toHaveLength(1)
  })

  it('time 为 NaN、Infinity 或负数时显示 00:00:00', () => {
    for (const time of [NaN, Infinity, -1000]) {
      const w = mount(SeeCountDown, { props: { time, autoStart: false } })
      expect(w.text(), String(time)).toBe('00:00:00')
    }
  })

  it('运行中更新 time 后继续计时，暂停时更新 time 后保持暂停', async () => {
    const r = mount(SeeCountDown, { props: { time: 10000 } })
    vi.advanceTimersByTime(2000)
    await r.setProps({ time: 5000 })
    vi.advanceTimersByTime(1000)
    await r.vm.$nextTick()
    expect(r.text()).toBe('00:00:04')
    r.unmount()
    const p = mount(SeeCountDown, { props: { time: 10000 } })
    vi.advanceTimersByTime(2000)
    ;(p.vm as unknown as VM).pause()
    await p.setProps({ time: 5000 })
    vi.advanceTimersByTime(1000)
    await p.vm.$nextTick()
    expect(p.text()).toBe('00:00:05')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('sss 与 SS 作为完整占位符处理', () => {
    const a = mount(SeeCountDown, { props: { time: 90061001, autoStart: false, format: 'sss' } })
    expect(a.text()).toBe('sss')
    const b = mount(SeeCountDown, { props: { time: 90061001, autoStart: false, format: 'SS', millisecond: true } })
    expect(b.text()).toBe('00')
  })
})
