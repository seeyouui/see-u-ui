import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeRollingText from '../../uni_modules/see-u-ui/components/see-rolling-text/see-rolling-text.vue'

describe('SeeRollingText', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders columns for each character', () => {
    const wrapper = mount(SeeRollingText, {
      props: { text: '12', startText: '00', autoStart: false }
    })
    expect(wrapper.findAll('.see-rolling-text__item').length).toBe(2)
    expect(wrapper.find('.see-rolling-text').attributes('role')).toBe('text')
  })

  it('exposes start and emits onFinish', async () => {
    const wrapper = mount(SeeRollingText, {
      props: { text: 99, startText: 0, duration: 100, autoStart: false }
    })
    const vm = wrapper.vm as unknown as { start: () => void }
    vm.start()
    await vi.advanceTimersByTimeAsync(30)
    await vi.advanceTimersByTimeAsync(250)
    expect(wrapper.emitted('onFinish')).toBeTruthy()
  })

  it('autoStarts on mount', async () => {
    const wrapper = mount(SeeRollingText, {
      props: { text: '8', startText: '0', duration: 50, autoStart: true }
    })
    await vi.advanceTimersByTimeAsync(200)
    expect(wrapper.emitted('onFinish')).toBeTruthy()
  })

  it('重启会取消上一轮 onFinish 定时器', async () => {
    const wrapper = mount(SeeRollingText, {
      props: { text: '1', startText: '0', duration: 100, autoStart: true }
    })
    await vi.advanceTimersByTimeAsync(30)
    await wrapper.setProps({ text: '5' })
    await vi.advanceTimersByTimeAsync(30 + 100 + 100)
    expect((wrapper.emitted('onFinish') || []).length).toBe(1)
  })

  it('卸载后清理定时器，推进时间不抛错', async () => {
    const wrapper = mount(SeeRollingText, {
      props: { text: '3', startText: '0', duration: 200, autoStart: true }
    })
    await vi.advanceTimersByTimeAsync(30)
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(1000)
    }).not.toThrow()
  })
})
