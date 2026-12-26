/**
 * SeeToast 微信小程序（MP-WEIXIN）专项测试
 * 验证无 rAF 回退下入场动画、快速关闭取消 enter raf、卸载后不再触发关闭回调
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import SeeToast from '../../uni_modules/see-u-ui/components/see-toast/see-toast.vue'
import { toast } from '../../uni_modules/see-u-ui/components/see-toast'

enableAutoUnmount(afterEach)

describe('SeeToast (MP-WEIXIN)', () => {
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
    const wrapper = mount(SeeToast, { props: { show: true, message: '提示' } })
    await nextTick()
    const root = wrapper.find('.see-toast')
    expect(root.attributes('role')).toBe('status')
    expect(root.attributes('aria-live')).toBe('polite')
  })

  it('无 requestAnimationFrame 时通过 setTimeout 回退进入可见态', async () => {
    const wrapper = mount(SeeToast, { props: { show: false, message: 'hi', duration: 0 } })
    await wrapper.setProps({ show: true })
    await nextTick()
    expect(wrapper.find('.see-toast--visible').exists()).toBe(false)
    vi.advanceTimersByTime(20)
    await nextTick()
    expect(wrapper.find('.see-toast--visible').exists()).toBe(true)
  })

  it('open 后立即 close 时取消入场 raf，visible 类不会回弹', async () => {
    const wrapper = mount(SeeToast, { props: { show: false, message: 'tmp', duration: 0 } })
    await wrapper.setProps({ show: true })
    await nextTick()
    await wrapper.setProps({ show: false })
    await nextTick()
    vi.advanceTimersByTime(50)
    await nextTick()
    expect(wrapper.find('.see-toast--visible').exists()).toBe(false)
  })

  it('卸载后清理定时器，不再 emit onClose', async () => {
    const wrapper = mount(SeeToast, { props: { show: true, message: 'bye', duration: 200 } })
    await nextTick()
    wrapper.unmount()
    vi.advanceTimersByTime(600)
    expect(wrapper.emitted('onClose')).toBeUndefined()
  })

  it('无 rAF 时切页会取消旧宿主的入场，回退后仍能显示新消息', async () => {
    const first = mount(SeeToast)
    toast.loading('旧页')
    await nextTick()
    const second = mount(SeeToast)
    toast.show({ message: '新页', position: 'top', duration: 0 })
    await nextTick()
    await vi.advanceTimersByTimeAsync(30)
    expect(first.attributes('aria-hidden')).toBe('true')
    expect(second.classes()).toContain('see-toast--top')
    expect(second.classes()).toContain('see-toast--visible')
    second.unmount()
    toast.success('返回', 50)
    await nextTick()
    await vi.advanceTimersByTimeAsync(30)
    expect(first.text()).toContain('返回')
    expect(first.classes()).toContain('see-toast--visible')
    await vi.advanceTimersByTimeAsync(350)
    expect(first.attributes('aria-hidden')).toBe('true')
  })
})
