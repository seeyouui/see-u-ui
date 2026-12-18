/**
 * SeePopup 微信小程序（MP-WEIXIN）专项测试
 * 验证 #ifndef H5 模板渲染（无 Teleport）、nextTick+setTimeout 入场动画、快速切换竞态清理与生命周期安全
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeePopup from '../../uni_modules/see-u-ui/components/see-popup/see-popup.vue'

describe('SeePopup (MP-WEIXIN)', () => {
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

  it('无 Teleport 直接在组件树内渲染弹层与无障碍属性', async () => {
    const wrapper = mount(SeePopup, {
      props: { show: true, title: '操作菜单', isShowHeader: true },
      slots: { default: '<text class="mp-slot">小程序内容</text>' }
    })
    await nextTick()
    const root = wrapper.find('.see-popup')
    const container = wrapper.find('.see-popup__container')
    expect(root.exists()).toBe(true)
    expect(root.attributes('style') || '').not.toContain('display: none')
    expect(container.attributes('role')).toBe('dialog')
    expect(container.attributes('aria-modal')).toBe('true')
    expect(container.attributes('aria-label')).toBe('操作菜单')
    expect(wrapper.find('.mp-slot').text()).toBe('小程序内容')
  })

  it('无 requestAnimationFrame 时通过 nextTick + setTimeout 进入显示状态并触发 onOpened', async () => {
    const wrapper = mount(SeePopup, { props: { show: false, duration: 200 } })
    await wrapper.setProps({ show: true })
    await nextTick()

    expect(wrapper.emitted('onOpen')).toHaveLength(1)
    expect(wrapper.find('.see-popup__container--show').exists()).toBe(false)

    vi.advanceTimersByTime(20)
    await nextTick()
    expect(wrapper.find('.see-popup__container--show').exists()).toBe(true)

    vi.advanceTimersByTime(180)
    await nextTick()
    expect(wrapper.emitted('onOpened')).toHaveLength(1)
  })

  it('open 后 20ms 内立即 close 时取消入场定时器，isShow 不会回弹为 true', async () => {
    const wrapper = mount(SeePopup, { props: { show: false, duration: 150 } })
    await wrapper.setProps({ show: true })
    await nextTick()

    // 尚未到 20ms 入场定时器触发前即关闭
    await wrapper.setProps({ show: false })
    await nextTick()

    vi.advanceTimersByTime(30)
    await nextTick()
    expect(wrapper.find('.see-popup__container--show').exists()).toBe(false)
    expect(wrapper.emitted('onOpened')).toBeUndefined()

    vi.advanceTimersByTime(150)
    await nextTick()
    expect(wrapper.emitted('onClosed')).toHaveLength(1)
    expect(wrapper.find('.see-popup').attributes('style')).toContain('display: none')
  })

  it('卸载后清理入场与动画定时器，不再触发 onOpened / onClosed', async () => {
    const wrapper = mount(SeePopup, { props: { show: true, duration: 200 } })
    await nextTick()
    wrapper.unmount()

    vi.advanceTimersByTime(300)
    await nextTick()
    expect(wrapper.emitted('onOpened')).toBeUndefined()
    expect(wrapper.emitted('onClosed')).toBeUndefined()
  })

  it('遮罩点击支持同步/异步 beforeClose 及 Promise reject 安全兜底', async () => {
    // 1. 同步返回 false 阻止关闭
    const syncBlock = vi.fn(() => false)
    const w1 = mount(SeePopup, {
      props: { show: true, duration: 100, beforeClose: syncBlock }
    })
    await nextTick()
    await w1.find('.see-popup__overlay').trigger('click')
    expect(syncBlock).toHaveBeenCalledTimes(1)
    expect(w1.emitted('onClose')).toBeUndefined()

    // 2. 异步 reject 不抛未捕获异常且保持打开
    const asyncReject = vi.fn(() => Promise.reject(new Error('cancel')))
    const w2 = mount(SeePopup, {
      props: { show: true, duration: 100, beforeClose: asyncReject }
    })
    await nextTick()
    await w2.find('.see-popup__overlay').trigger('click')
    await Promise.resolve()
    await nextTick()
    expect(asyncReject).toHaveBeenCalledTimes(1)
    expect(w2.emitted('onClose')).toBeUndefined()

    // 3. 异步 resolve(true) 允许关闭
    const asyncAllow = vi.fn(() => Promise.resolve(true))
    const w3 = mount(SeePopup, {
      props: { show: true, duration: 100, beforeClose: asyncAllow }
    })
    await nextTick()
    await w3.find('.see-popup__overlay').trigger('click')
    await Promise.resolve()
    await nextTick()
    expect(w3.emitted('onClose')).toHaveLength(1)
    vi.advanceTimersByTime(100)
    await nextTick()
    expect(w3.emitted('onClosed')).toHaveLength(1)
  })

  it('expose toggle() 在开关状态间切换', async () => {
    const wrapper = mount(SeePopup, { props: { show: false, duration: 100 } })
    const vm = wrapper.vm as any
    vm.toggle()
    await nextTick()
    expect(wrapper.find('.see-popup').attributes('style') || '').not.toContain('display: none')

    vm.toggle()
    vi.advanceTimersByTime(100)
    await nextTick()
    expect(wrapper.find('.see-popup').attributes('style')).toContain('display: none')
  })
})
