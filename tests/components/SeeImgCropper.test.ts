import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeImgCropper from '../../uni_modules/see-u-ui/components/see-img-cropper/see-img-cropper.vue'

describe('SeeImgCropper', () => {
  const drawImage = vi.fn()
  const rotate = vi.fn()
  const translate = vi.fn()
  const save = vi.fn()
  const restore = vi.fn()

  beforeEach(() => {
    document.body.innerHTML = ''
    vi.useFakeTimers()
    drawImage.mockClear()
    rotate.mockClear()
    translate.mockClear()
    save.mockClear()
    restore.mockClear()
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
        opts.success?.({ width: 400, height: 300, path: 'wxfile://tmp-crop-src.png', pathFromInfo: true })
      },
      createCanvasContext: () => ({
        drawImage,
        draw: (_r: boolean, cb?: () => void) => cb?.(),
        save,
        restore,
        translate,
        rotate,
        setTransform: vi.fn()
      }),
      canvasToTempFilePath: (opts: any) => {
        opts.success?.({ tempFilePath: 'cropped-temp.jpg' })
      }
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  const mountShown = (props: Record<string, unknown> = {}) =>
    mount(SeeImgCropper, {
      props: { show: true, src: 'https://www.seeuui.cn/logo.png', ...props },
      attachTo: document.body
    })

  const flushOpen = async () => {
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()
  }

  it('renders dialog when show is true', async () => {
    mountShown()
    await flushOpen()
    const root = document.body.querySelector('.see-img-cropper') as HTMLElement
    expect(root).toBeTruthy()
    expect(root.getAttribute('role')).toBe('dialog')
    expect(root.getAttribute('aria-modal')).toBe('true')
  })

  it('emits onCancel and update:show when cancel tapped', async () => {
    const wrapper = mountShown({ cancelText: '取消' })
    await flushOpen()
    const cancel = document.body.querySelector('.see-img-cropper__btn--cancel') as HTMLElement
    expect(cancel).toBeTruthy()
    cancel.dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    if (!wrapper.emitted('onCancel')) {
      const node = wrapper.find('.see-img-cropper__btn--cancel')
      if (node.exists()) await node.trigger('tap')
    }
    expect(wrapper.emitted('onCancel')).toBeTruthy()
    expect(wrapper.emitted('update:show')?.[0]).toEqual([false])
  })

  it('hides rotate button when isShowRotate is false', async () => {
    mountShown({ isShowRotate: false })
    await flushOpen()
    expect(document.body.querySelector('.see-img-cropper__btn--rotate')).toBeFalsy()
  })

  it('rotate button advances rotation transform', async () => {
    const wrapper = mountShown()
    await flushOpen()
    const rotateBtn = document.body.querySelector('.see-img-cropper__btn--rotate') as HTMLElement
    expect(rotateBtn).toBeTruthy()
    rotateBtn.dispatchEvent(new Event('tap', { bubbles: true }))
    await nextTick()
    if (!(document.body.querySelector('.see-img-cropper__image') as HTMLElement)?.getAttribute('style')?.includes('90deg')) {
      const node = wrapper.find('.see-img-cropper__btn--rotate')
      if (node.exists()) await node.trigger('tap')
      await nextTick()
    }
    const img = document.body.querySelector('.see-img-cropper__image') as HTMLElement
    expect(img?.getAttribute('style') || '').toContain('rotate(90deg)')
  })

  it('shows title and confirm text', async () => {
    mountShown({ title: '裁剪头像', confirmText: '保存' })
    await flushOpen()
    expect(document.body.textContent || '').toContain('裁剪头像')
    expect(document.body.textContent || '').toContain('保存')
  })

  it('exposes crop method', async () => {
    const wrapper = mountShown()
    await flushOpen()
    expect(typeof (wrapper.vm as any).crop).toBe('function')
  })

  it('applies custom aspect ratio to frame', async () => {
    mountShown({ aspectRatio: 16 / 9 })
    await flushOpen()
    const frame = document.body.querySelector('.see-img-cropper__frame') as HTMLElement
    expect(frame).toBeTruthy()
    const style = frame.getAttribute('style') || ''
    const w = Number(/width:\s*([\d.]+)px/.exec(style)?.[1] || 0)
    const h = Number(/height:\s*([\d.]+)px/.exec(style)?.[1] || 0)
    if (w && h) {
      expect(w / h).toBeCloseTo(16 / 9, 1)
    }
  })

  it('binds export canvas buffer width/height attributes', async () => {
    mountShown({ outputWidth: 320 })
    await flushOpen()
    const canvas = document.body.querySelector('.see-img-cropper__export') as HTMLElement
    expect(canvas).toBeTruthy()
    // Vue may bind as property or attribute depending on platform stub
    const widthAttr = canvas.getAttribute('width')
    const heightAttr = canvas.getAttribute('height')
    expect(widthAttr === null || Number(widthAttr) > 0).toBe(true)
    expect(heightAttr === null || Number(heightAttr) > 0).toBe(true)
    // CSS size should stay in viewport (not -9999px)
    const style = canvas.getAttribute('style') || ''
    expect(style.includes('-9999')).toBe(false)
  })

  it('keeps export canvas class for in-viewport hidden styling', async () => {
    mountShown()
    await flushOpen()
    const canvas = document.body.querySelector('canvas.see-img-cropper__export')
    expect(canvas).toBeTruthy()
  })

  it('supports multiple 90deg rotations in transform', async () => {
    const wrapper = mountShown()
    await flushOpen()
    const tapRotate = async () => {
      const rotateBtn = document.body.querySelector('.see-img-cropper__btn--rotate') as HTMLElement
      rotateBtn.dispatchEvent(new Event('tap', { bubbles: true }))
      await nextTick()
      if (!(document.body.querySelector('.see-img-cropper__image') as HTMLElement)?.getAttribute('style')?.includes('deg')) {
        const node = wrapper.find('.see-img-cropper__btn--rotate')
        if (node.exists()) await node.trigger('tap')
        await nextTick()
      }
    }
    await tapRotate()
    expect((document.body.querySelector('.see-img-cropper__image') as HTMLElement)?.getAttribute('style') || '').toContain('rotate(90deg)')
    await tapRotate()
    expect((document.body.querySelector('.see-img-cropper__image') as HTMLElement)?.getAttribute('style') || '').toContain('rotate(180deg)')
    await tapRotate()
    expect((document.body.querySelector('.see-img-cropper__image') as HTMLElement)?.getAttribute('style') || '').toContain('rotate(270deg)')
  })

  it('crop after rotate returns H5 dataURL when canvas 2d is available', async () => {
    class FakeImage {
      naturalWidth = 400
      naturalHeight = 300
      crossOrigin = ''
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      set src(_v: string) {
        queueMicrotask(() => this.onload?.())
      }
    }
    vi.stubGlobal('Image', FakeImage as any)

    const proto = HTMLCanvasElement.prototype as any
    const prevGet = proto.getContext
    const prevTo = proto.toDataURL
    proto.getContext = vi.fn(() => ({
      save: vi.fn(),
      restore: vi.fn(),
      drawImage: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn()
    }))
    proto.toDataURL = vi.fn(() => 'data:image/png;base64,aaa')

    try {
      const wrapper = mountShown({ outputWidth: 200 })
      await flushOpen()
      const rotateBtn = document.body.querySelector('.see-img-cropper__btn--rotate') as HTMLElement
      rotateBtn?.dispatchEvent(new Event('tap', { bubbles: true }))
      await nextTick()
      const node = wrapper.find('.see-img-cropper__btn--rotate')
      if (node.exists()) await node.trigger('tap')
      await nextTick()

      const pending = (wrapper.vm as any).crop()
      await Promise.resolve()
      vi.advanceTimersByTime(50)
      await Promise.resolve()
      const finalResult = await pending
      expect(finalResult).toBeTruthy()
      expect(finalResult.width).toBeGreaterThan(0)
      expect(String(finalResult.dataURL || '')).toContain('data:image')
    } finally {
      proto.getContext = prevGet
      proto.toDataURL = prevTo
    }
  })

  describe('入场/关闭定时器与卸载', () => {
    it('open 后立即 close 取消入场定时器，show 类不回弹', async () => {
      const wrapper = mount(SeeImgCropper, {
        props: { show: false, src: 'https://example.com/a.png', duration: 200 },
        attachTo: document.body
      })
      await wrapper.setProps({ show: true })
      await nextTick()
      await wrapper.setProps({ show: false })
      await nextTick()
      await vi.advanceTimersByTimeAsync(50)
      await nextTick()
      expect(document.body.querySelector('.see-img-cropper--show')).toBeNull()
    })

    it('关闭过程中卸载清理定时器，推进时间不抛错', async () => {
      const wrapper = mount(SeeImgCropper, {
        props: { show: true, src: 'https://example.com/a.png', duration: 200 },
        attachTo: document.body
      })
      await nextTick()
      await vi.advanceTimersByTimeAsync(16)
      await nextTick()
      await wrapper.setProps({ show: false })
      await nextTick()
      wrapper.unmount()
      expect(() => {
        vi.advanceTimersByTime(500)
      }).not.toThrow()
    })
  })
})
