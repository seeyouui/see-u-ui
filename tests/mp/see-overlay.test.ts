/**
 * SeeOverlay 微信小程序（MP-WEIXIN）专项测试
 * 验证关闭定时器可取消、卸载不再 emit onClose
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeOverlay from '../../uni_modules/see-u-ui/components/see-overlay/see-overlay.vue'

describe('SeeOverlay (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('渲染 presentation 无障碍属性', async () => {
    const wrapper = mount(SeeOverlay, { props: { show: true } })
    await nextTick()
    const root = wrapper.find('.see-overlay')
    expect(root.attributes('role')).toBe('presentation')
    expect(root.attributes('aria-hidden')).toBe('true')
  })

  it('关闭动画结束后才卸载并 emit onClose', async () => {
    const wrapper = mount(SeeOverlay, { props: { show: true, duration: 200 } })
    await nextTick()
    expect(wrapper.find('.see-overlay').exists()).toBe(true)
    await wrapper.setProps({ show: false })
    await nextTick()
    expect(wrapper.find('.see-overlay').exists()).toBe(true)
    expect(wrapper.emitted('onClose')).toBeUndefined()
    vi.advanceTimersByTime(200)
    await nextTick()
    expect(wrapper.find('.see-overlay').exists()).toBe(false)
    expect(wrapper.emitted('onClose')).toBeTruthy()
  })

  it('关闭动画中再次打开会取消 closeTimer，保持可见', async () => {
    const wrapper = mount(SeeOverlay, { props: { show: true, duration: 300 } })
    await nextTick()
    await wrapper.setProps({ show: false })
    await nextTick()
    await wrapper.setProps({ show: true })
    await nextTick()
    vi.advanceTimersByTime(300)
    await nextTick()
    expect(wrapper.find('.see-overlay').exists()).toBe(true)
    expect(wrapper.emitted('onClose')).toBeUndefined()
    expect(wrapper.emitted('onOpen')?.length).toBeGreaterThanOrEqual(1)
  })

  it('卸载后清理 closeTimer，不再 emit onClose', async () => {
    const wrapper = mount(SeeOverlay, { props: { show: true, duration: 200 } })
    await nextTick()
    await wrapper.setProps({ show: false })
    await nextTick()
    wrapper.unmount()
    vi.advanceTimersByTime(500)
    expect(wrapper.emitted('onClose')).toBeUndefined()
  })
})
