/**
 * SeeImagePreview 微信小程序（MP-WEIXIN）专项测试
 * 验证入场 16ms 定时器可取消、关闭/卸载清理、show 类不回弹
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeImagePreview from '../../uni_modules/see-u-ui/components/see-image-preview/see-image-preview.vue'

const images = ['https://cdn.example.com/a.png', 'https://cdn.example.com/b.png']

describe('SeeImagePreview (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('渲染 dialog 无障碍属性', async () => {
    const wrapper = mount(SeeImagePreview, {
      props: { show: true, images, ariaLabel: '相册预览' }
    })
    await nextTick()
    vi.advanceTimersByTime(16)
    await nextTick()
    const root = wrapper.find('.see-image-preview')
    expect(root.attributes('role')).toBe('dialog')
    expect(root.attributes('aria-modal')).toBe('true')
    expect(root.attributes('aria-label')).toBe('相册预览')
  })

  it('打开后 16ms 进入 active 态', async () => {
    const wrapper = mount(SeeImagePreview, { props: { show: false, images } })
    await wrapper.setProps({ show: true })
    await nextTick()
    expect(wrapper.find('.see-image-preview--active').exists()).toBe(false)
    vi.advanceTimersByTime(16)
    await nextTick()
    expect(wrapper.find('.see-image-preview--active').exists()).toBe(true)
    expect(wrapper.emitted('onOpen')).toBeTruthy()
  })

  it('open 后立即 close 取消入场定时器，active 类不回弹', async () => {
    const wrapper = mount(SeeImagePreview, {
      props: { show: false, images, duration: 200 }
    })
    await wrapper.setProps({ show: true })
    await nextTick()
    await wrapper.setProps({ show: false })
    await nextTick()
    vi.advanceTimersByTime(50)
    await nextTick()
    expect(wrapper.find('.see-image-preview--active').exists()).toBe(false)
    expect(wrapper.emitted('onClose')).toBeTruthy()
  })

  it('卸载时清理入场/关闭定时器，推进时间不抛错', async () => {
    const wrapper = mount(SeeImagePreview, {
      props: { show: true, images, duration: 200 }
    })
    await nextTick()
    // 入场 16ms 尚未完成时卸载
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(500)
    }).not.toThrow()
  })

  it('关闭动画中卸载会清理 closeTimer，推进时间不抛错', async () => {
    const wrapper = mount(SeeImagePreview, {
      props: { show: true, images, duration: 200 }
    })
    await nextTick()
    vi.advanceTimersByTime(16)
    await nextTick()
    await wrapper.setProps({ show: false })
    await nextTick()
    expect(wrapper.emitted('onClose')).toBeTruthy()
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(500)
    }).not.toThrow()
  })
})
