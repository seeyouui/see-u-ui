/**
 * SeeImgCropper 微信小程序（MP-WEIXIN）专项测试
 * 验证入场定时器可取消、关闭/卸载清理、show 类不回弹
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeImgCropper from '../../uni_modules/see-u-ui/components/see-img-cropper/see-img-cropper.vue'

describe('SeeImgCropper (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('uni', {
      createSelectorQuery: () => {
        const q: any = {
          in: () => q,
          select: () => q,
          boundingClientRect: (cb: (rect: any) => void) => {
            cb({ width: 375, height: 600, left: 0, top: 0 })
            return q
          },
          exec: (cb?: () => void) => {
            cb?.()
          }
        }
        return q
      },
      getImageInfo: (opts: any) => {
        opts.success?.({ width: 400, height: 300, path: 'wxfile://tmp-crop.png' })
      },
      createCanvasContext: () => ({
        drawImage: vi.fn(),
        draw: (_r: boolean, cb?: () => void) => cb?.(),
        save: vi.fn(),
        restore: vi.fn(),
        translate: vi.fn(),
        rotate: vi.fn(),
        setTransform: vi.fn()
      }),
      canvasToTempFilePath: (opts: any) => {
        opts.success?.({ tempFilePath: 'cropped.jpg' })
      }
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('渲染 dialog 无障碍属性', async () => {
    const wrapper = mount(SeeImgCropper, {
      props: { show: true, src: 'https://cdn.example.com/a.png', ariaLabel: '裁剪头像' }
    })
    await nextTick()
    vi.advanceTimersByTime(16)
    await nextTick()
    const root = wrapper.find('.see-img-cropper')
    expect(root.attributes('role')).toBe('dialog')
    expect(root.attributes('aria-modal')).toBe('true')
    expect(root.attributes('aria-label')).toBe('裁剪头像')
  })

  it('打开后 16ms 进入 show 态并 emit onOpen', async () => {
    const wrapper = mount(SeeImgCropper, {
      props: { show: false, src: 'https://cdn.example.com/a.png' }
    })
    await wrapper.setProps({ show: true })
    await nextTick()
    expect(wrapper.find('.see-img-cropper--show').exists()).toBe(false)
    await vi.advanceTimersByTimeAsync(16)
    await nextTick()
    expect(wrapper.find('.see-img-cropper--show').exists()).toBe(true)
    expect(wrapper.emitted('onOpen')).toBeTruthy()
  })

  it('open 后立即 close 取消入场定时器，show 类不回弹', async () => {
    const wrapper = mount(SeeImgCropper, {
      props: { show: false, src: 'https://cdn.example.com/a.png', duration: 200 }
    })
    await wrapper.setProps({ show: true })
    await nextTick()
    await wrapper.setProps({ show: false })
    await nextTick()
    await vi.advanceTimersByTimeAsync(50)
    await nextTick()
    expect(wrapper.find('.see-img-cropper--show').exists()).toBe(false)
  })

  it('卸载后清理定时器，推进时间不抛错', async () => {
    const wrapper = mount(SeeImgCropper, {
      props: { show: true, src: 'https://cdn.example.com/a.png', duration: 200 }
    })
    await nextTick()
    await wrapper.setProps({ show: false })
    await nextTick()
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(500)
    }).not.toThrow()
  })
})
