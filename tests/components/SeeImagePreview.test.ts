import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeImagePreview from '../../uni_modules/see-u-ui/components/see-image-preview/see-image-preview.vue'

const images = ['https://example.com/a.png', 'https://example.com/b.png', 'https://example.com/c.png']

const touchEvent = (type: string, touches: Array<{ clientX: number; clientY: number }>, changed = touches) => {
  const event = new Event(type, { bubbles: true, cancelable: true }) as Event & {
    touches: typeof touches
    changedTouches: typeof changed
  }
  Object.defineProperty(event, 'touches', { value: touches })
  Object.defineProperty(event, 'changedTouches', { value: changed })
  return event
}

describe('SeeImagePreview', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders dialog with index and close when shown', async () => {
    mount(SeeImagePreview, {
      props: { show: true, images, startPosition: 1 },
      attachTo: document.body
    })
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()

    const root = document.body.querySelector('.see-image-preview') as HTMLElement
    expect(root).toBeTruthy()
    expect(root.getAttribute('role')).toBe('dialog')
    expect(root.getAttribute('aria-modal')).toBe('true')

    const index = document.body.querySelector('.see-image-preview__index-text') as HTMLElement
    expect(index?.textContent?.replace(/\s+/g, ' ').trim()).toBe('2 / 3')

    const close = document.body.querySelector('.see-image-preview__close') as HTMLElement
    expect(close).toBeTruthy()
    expect(close.getAttribute('role')).toBe('button')
  })

  it('emits onChange when swiper changes', async () => {
    const wrapper = mount(SeeImagePreview, {
      props: { show: true, images, startPosition: 0 },
      attachTo: document.body
    })
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()

    const swiper = wrapper.findComponent({ name: 'uni-swiper' })
    expect(swiper.exists()).toBe(true)
    await swiper.trigger('change', { detail: { current: 2 } })
    expect(wrapper.emitted('onChange')?.[0]).toEqual([2])
  })

  it('close button emits update:show false and onClose', async () => {
    const wrapper = mount(SeeImagePreview, {
      props: { show: true, images },
      attachTo: document.body
    })
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()

    const close = document.body.querySelector('.see-image-preview__close') as HTMLElement
    close.dispatchEvent(new Event('tap', { bubbles: true }))
    close.click()
    await nextTick()

    if (!wrapper.emitted('update:show')) {
      const node = wrapper.find('.see-image-preview__close')
      if (node.exists()) await node.trigger('tap')
    }

    expect(wrapper.emitted('update:show')?.[0]).toEqual([false])
    expect(wrapper.emitted('onClose')).toBeTruthy()
  })

  it('hides index and close when disabled', async () => {
    mount(SeeImagePreview, {
      props: {
        show: true,
        images,
        isShowIndex: false,
        isShowCloseBtn: false
      },
      attachTo: document.body
    })
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()

    expect(document.body.querySelector('.see-image-preview__index')).toBeFalsy()
    expect(document.body.querySelector('.see-image-preview__close')).toBeFalsy()
  })

  it('double-tap zooms then resets and emits onScale', async () => {
    const wrapper = mount(SeeImagePreview, {
      props: { show: true, images, isZoomable: true, doubleTapZoom: 2 },
      attachTo: document.body
    })
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()

    const zoom = document.body.querySelector('.see-image-preview__zoom') as HTMLElement
    expect(zoom).toBeTruthy()

    const touch = { clientX: 100, clientY: 100 }
    zoom.dispatchEvent(touchEvent('touchend', [], [touch]))
    zoom.dispatchEvent(touchEvent('touchend', [], [touch]))
    await nextTick()

    expect(wrapper.emitted('onScale')?.some((args) => args[0] === 2)).toBe(true)
    expect(zoom.getAttribute('style') || '').toContain('scale(2)')

    zoom.dispatchEvent(touchEvent('touchend', [], [touch]))
    zoom.dispatchEvent(touchEvent('touchend', [], [touch]))
    await nextTick()
    expect(zoom.getAttribute('style') || '').toContain('scale(1)')
  })

  it('pinch gesture updates scale toward maxZoom', async () => {
    mount(SeeImagePreview, {
      props: { show: true, images, maxZoom: 3 },
      attachTo: document.body
    })
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()

    const zoom = document.body.querySelector('.see-image-preview__zoom') as HTMLElement
    expect(zoom).toBeTruthy()
    zoom.dispatchEvent(
      touchEvent('touchstart', [
        { clientX: 0, clientY: 0 },
        { clientX: 100, clientY: 0 }
      ])
    )
    zoom.dispatchEvent(
      touchEvent('touchmove', [
        { clientX: 0, clientY: 0 },
        { clientX: 200, clientY: 0 }
      ])
    )
    vi.advanceTimersByTime(32)
    await nextTick()
    expect(zoom.getAttribute('style') || '').toMatch(/scale\(2/)
  })

  it('resets zoom when swiper changes', async () => {
    const wrapper = mount(SeeImagePreview, {
      props: { show: true, images },
      attachTo: document.body
    })
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()

    const zoom = document.body.querySelector('.see-image-preview__zoom') as HTMLElement
    const touch = { clientX: 10, clientY: 10 }
    zoom.dispatchEvent(touchEvent('touchend', [], [touch]))
    zoom.dispatchEvent(touchEvent('touchend', [], [touch]))
    await nextTick()
    expect(zoom.getAttribute('style') || '').toContain('scale(2)')

    const swiper = wrapper.findComponent({ name: 'uni-swiper' })
    await swiper.trigger('change', { detail: { current: 1 } })
    await nextTick()
    // style only binds on the active slide; reset emits onScale(1)
    expect(wrapper.emitted('onScale')?.some((args) => args[0] === 1)).toBe(true)
    const activeZoom = Array.from(document.body.querySelectorAll('.see-image-preview__zoom')).find((node) =>
      (node.getAttribute('style') || '').includes('scale(')
    ) as HTMLElement | undefined
    expect(activeZoom?.getAttribute('style') || '').toContain('scale(1)')
  })

  describe('入场/关闭定时器与卸载', () => {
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
})
