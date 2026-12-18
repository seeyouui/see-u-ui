/**
 * SeeNotify 微信小程序（MP-WEIXIN）专项测试
 * 验证无 rAF 回退下入场动画、快速关闭取消 enter raf、卸载后不再触发关闭回调
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeNotify from '../../uni_modules/see-u-ui/components/see-notify/see-notify.vue'

describe('SeeNotify (MP-WEIXIN)', () => {
  const g = globalThis as any
  const nativeRaf = g.requestAnimationFrame
  const nativeCaf = g.cancelAnimationFrame

  beforeEach(() => {
    vi.useFakeTimers()
    g.requestAnimationFrame = undefined
    g.cancelAnimationFrame = undefined
  })

  afterEach(() => {
    g.requestAnimationFrame = nativeRaf
    g.cancelAnimationFrame = nativeCaf
    vi.useRealTimers()
  })

  it('渲染 role="status" / aria-live 无障碍属性', async () => {
    const wrapper = mount(SeeNotify, { props: { show: true, message: '通知内容', isClosable: true } })
    await nextTick()
    const root = wrapper.find('.see-notify')
    expect(root.attributes('role')).toBe('status')
    expect(root.attributes('aria-live')).toBe('polite')
    expect(wrapper.find('.see-notify__close').attributes('role')).toBe('button')
  })

  it('无 requestAnimationFrame 时通过 setTimeout 回退进入可见态', async () => {
    const wrapper = mount(SeeNotify, { props: { show: false, message: 'hi', duration: 0 } })
    await wrapper.setProps({ show: true })
    await nextTick()
    expect(wrapper.find('.see-notify--visible').exists()).toBe(false)
    vi.advanceTimersByTime(20)
    await nextTick()
    expect(wrapper.find('.see-notify--visible').exists()).toBe(true)
  })

  it('open 后立即 close 时取消入场 raf，visible 类不会回弹', async () => {
    const wrapper = mount(SeeNotify, { props: { show: false, message: 'tmp', duration: 0 } })
    await wrapper.setProps({ show: true })
    await nextTick()
    await wrapper.setProps({ show: false })
    await nextTick()
    vi.advanceTimersByTime(50)
    await nextTick()
    expect(wrapper.find('.see-notify--visible').exists()).toBe(false)
  })

  it('卸载后清理定时器，不再 emit onClose', async () => {
    const wrapper = mount(SeeNotify, { props: { show: true, message: 'bye', duration: 200 } })
    await nextTick()
    wrapper.unmount()
    vi.advanceTimersByTime(600)
    expect(wrapper.emitted('onClose')).toBeUndefined()
  })

  it('duration 到期后自动关闭并 emit onClose', async () => {
    const wrapper = mount(SeeNotify, { props: { show: false, message: 'auto', duration: 100 } })
    await wrapper.setProps({ show: true })
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()
    expect(wrapper.find('.see-notify--visible').exists()).toBe(true)
    vi.advanceTimersByTime(100)
    await nextTick()
    vi.advanceTimersByTime(300)
    await nextTick()
    expect(wrapper.emitted('onClose')).toBeTruthy()
    expect(wrapper.emitted('update:show')?.some((e) => e[0] === false)).toBe(true)
  })

  it('初始 show=true 挂载时也会启动 duration 自动关闭', async () => {
    const wrapper = mount(SeeNotify, { props: { show: true, message: 'init', duration: 80 } })
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()
    vi.advanceTimersByTime(80)
    await nextTick()
    vi.advanceTimersByTime(300)
    await nextTick()
    expect(wrapper.emitted('onClose')).toBeTruthy()
  })
})
