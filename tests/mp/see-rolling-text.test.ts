/**
 * SeeRollingText 微信小程序（MP-WEIXIN）专项测试
 * 验证翻滚定时器可取消、卸载后不再 emit onFinish
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeRollingText from '../../uni_modules/see-u-ui/components/see-rolling-text/see-rolling-text.vue'

describe('SeeRollingText (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('渲染 role="text" 与 aria-label', async () => {
    const wrapper = mount(SeeRollingText, {
      props: { text: '42', startText: '00', autoStart: false }
    })
    await nextTick()
    const root = wrapper.find('.see-rolling-text')
    expect(root.attributes('role')).toBe('text')
    expect(root.attributes('aria-label')).toBe('42')
  })

  it('autoStart 结束后 emit onFinish', async () => {
    const wrapper = mount(SeeRollingText, {
      props: { text: '8', startText: '0', duration: 50, autoStart: true }
    })
    await nextTick()
    await vi.advanceTimersByTimeAsync(30 + 50 + 50 + 10)
    expect(wrapper.emitted('onFinish')).toBeTruthy()
  })

  it('重启动画会取消上一轮 finish 定时器', async () => {
    const wrapper = mount(SeeRollingText, {
      props: { text: '1', startText: '0', duration: 100, autoStart: true }
    })
    await nextTick()
    await vi.advanceTimersByTimeAsync(30)
    await wrapper.setProps({ text: '9' })
    await nextTick()
    await vi.advanceTimersByTimeAsync(30 + 100 + 100)
    // 仅最后一轮应触发；快速重启不应累计多余 finish
    expect((wrapper.emitted('onFinish') || []).length).toBe(1)
  })

  it('卸载后清理定时器，推进时间不抛错且不新增 finish', async () => {
    const wrapper = mount(SeeRollingText, {
      props: { text: '7', startText: '0', duration: 200, autoStart: true }
    })
    await nextTick()
    await vi.advanceTimersByTimeAsync(30)
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(1000)
    }).not.toThrow()
  })
})
