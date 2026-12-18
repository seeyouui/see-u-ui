/**
 * SeeCurtain 微信小程序（MP-WEIXIN）专项测试
 * 验证入场定时器可取消、快速开关不回弹、卸载清理与外链复制分支
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeCurtain from '../../uni_modules/see-u-ui/components/see-curtain/see-curtain.vue'

describe('SeeCurtain (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    ;(uni as any).setClipboardData = vi.fn((opts: any) => opts?.success?.())
    ;(uni as any).showToast = vi.fn()
    ;(uni as any).navigateTo = vi.fn()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('渲染 dialog 无障碍属性', async () => {
    const wrapper = mount(SeeCurtain, { props: { show: true, ariaLabel: '活动弹窗' } })
    await nextTick()
    vi.advanceTimersByTime(16)
    await nextTick()
    const root = wrapper.find('.see-curtain')
    expect(root.attributes('role')).toBe('dialog')
    expect(root.attributes('aria-modal')).toBe('true')
    expect(root.attributes('aria-label')).toBe('活动弹窗')
  })

  it('打开后 16ms 进入 show 态', async () => {
    const wrapper = mount(SeeCurtain, { props: { show: false } })
    await wrapper.setProps({ show: true })
    await nextTick()
    expect(wrapper.find('.see-curtain__panel--show').exists()).toBe(false)
    vi.advanceTimersByTime(16)
    await nextTick()
    expect(wrapper.find('.see-curtain__panel--show').exists()).toBe(true)
    expect(wrapper.emitted('onOpen')).toBeTruthy()
  })

  it('open 后立即 close 取消入场定时器，show 类不回弹', async () => {
    const wrapper = mount(SeeCurtain, { props: { show: false, duration: 200 } })
    await wrapper.setProps({ show: true })
    await nextTick()
    await wrapper.setProps({ show: false })
    await nextTick()
    vi.advanceTimersByTime(50)
    await nextTick()
    expect(wrapper.find('.see-curtain__panel--show').exists()).toBe(false)
    vi.advanceTimersByTime(200)
    await nextTick()
    expect(wrapper.emitted('onClose')).toBeTruthy()
  })

  it('卸载后清理定时器，不再 emit onClose', async () => {
    const wrapper = mount(SeeCurtain, { props: { show: true, duration: 200 } })
    await nextTick()
    await wrapper.setProps({ show: false })
    await nextTick()
    wrapper.unmount()
    vi.advanceTimersByTime(500)
    expect(wrapper.emitted('onClose')).toBeUndefined()
  })

  it('http 外链在 MP 下走 setClipboardData 并 toast', async () => {
    const wrapper = mount(SeeCurtain, {
      props: { show: true, src: 'https://cdn.example.com/a.png', to: 'https://www.seeuui.cn', isCloseOnClickImage: false }
    })
    await nextTick()
    vi.advanceTimersByTime(16)
    await nextTick()
    await wrapper.find('.see-curtain__body').trigger('tap')
    expect((uni as any).setClipboardData).toHaveBeenCalled()
    expect((uni as any).showToast).toHaveBeenCalled()
    expect((uni as any).navigateTo).not.toHaveBeenCalled()
  })
})
