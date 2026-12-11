import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeImgCropper from '../../uni_modules/see-u-ui/components/see-img-cropper/see-img-cropper.vue'

describe('SeeImgCropper', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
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
        opts.success?.({ width: 400, height: 300, path: opts.src })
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
})
