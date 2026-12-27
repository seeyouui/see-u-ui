import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick, render } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeFab from '../../uni_modules/see-u-ui/components/see-fab/see-fab.vue'

const touchEvent = (type: string, touches: Array<{ clientX: number; clientY: number }>) => {
  const event = new Event(type, { bubbles: true, cancelable: true }) as Event & {
    touches: typeof touches
  }
  Object.defineProperty(event, 'touches', { value: touches })
  Object.defineProperty(event, 'changedTouches', { value: touches })
  return event
}

describe('SeeFab', () => {
  const flushFrame = async () => {
    await new Promise<void>((resolve) => {
      raf(() => resolve())
    })
    await nextTick()
  }

  beforeEach(() => {
    vi.stubGlobal('uni', {
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667, screenWidth: 375, screenHeight: 667 })
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders default floating button with a11y role', () => {
    const wrapper = mount(SeeFab)
    const root = wrapper.find('.see-fab')
    expect(root.exists()).toBe(true)
    expect(root.attributes('role')).toBe('button')
    expect(root.attributes('aria-label')).toBe('悬浮按钮')
    expect(root.classes()).toContain('see-fab--primary')
    expect(root.classes()).toContain('see-fab--circle')
    expect(root.text()).toContain('+')
  })

  it('applies position offsets for right-bottom by default', () => {
    const wrapper = mount(SeeFab)
    const style = wrapper.find('.see-fab').attributes('style') || ''
    expect(style).toContain('right: 20px')
    expect(style).toContain('bottom: 20px')
  })

  it('supports text, type and left-bottom position', () => {
    const wrapper = mount(SeeFab, {
      props: { icon: '✎', text: '反馈', type: 'success', position: 'left-bottom' }
    })
    const root = wrapper.find('.see-fab')
    expect(root.classes()).toContain('see-fab--success')
    expect(root.classes()).toContain('see-fab--with-text')
    expect(root.attributes('aria-label')).toBe('反馈')
    const style = root.attributes('style') || ''
    expect(style).toContain('left: 20px')
    expect(style).toContain('bottom: 20px')
  })

  it('emits onClick and respects isDisabled', async () => {
    const wrapper = mount(SeeFab)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()

    const disabled = mount(SeeFab, { props: { isDisabled: true } })
    await disabled.trigger('tap')
    expect(disabled.emitted('onClick')).toBeFalsy()
    expect(disabled.find('.see-fab').attributes('aria-disabled')).toBe('true')
  })

  it('honors explicit offsets over position defaults', () => {
    const wrapper = mount(SeeFab, { props: { right: 12, bottom: 48 } })
    const style = wrapper.find('.see-fab').attributes('style') || ''
    expect(style).toContain('right: 12px')
    expect(style).toContain('bottom: 48px')
  })

  it('drags and magnets to the nearer edge, emits onDragEnd', async () => {
    const wrapper = mount(SeeFab, {
      props: { isDraggable: true, isMagnet: true, magnetGap: 16, position: 'right-bottom' }
    })
    const root = wrapper.find('.see-fab')
    expect(root.classes()).toContain('see-fab--draggable')

    const el = root.element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 300, clientY: 500 }]))
    el.dispatchEvent(touchEvent('touchmove', [{ clientX: 40, clientY: 480 }]))
    await nextTick()
    el.dispatchEvent(touchEvent('touchend', [{ clientX: 40, clientY: 480 }]))
    await nextTick()

    const end = wrapper.emitted('onDragEnd')?.[0]?.[0] as {
      left: number
      top: number
      right: number
      bottom: number
    }
    expect(end).toBeTruthy()
    expect(end.left).toBe(16)
    expect(typeof end.top).toBe('number')
    expect(typeof end.right).toBe('number')
  })

  it('applies the current drag axis after reading the window bounds', async () => {
    const host = document.createElement('div')
    const draw = (dragAxis: 'x' | 'y') => render(h(SeeFab, { left: 70, top: 90, isDraggable: true, isMagnet: false, dragAxis }), host)
    draw('x')
    try {
      const button = host.querySelector<HTMLElement>('.see-fab')!
      button.dispatchEvent(touchEvent('touchstart', [{ clientX: 100, clientY: 100 }]))
      const bounds = { windowWidth: 375, windowHeight: 667 }
      vi.stubGlobal('uni', {
        getSystemInfoSync: vi
          .fn(() => bounds)
          .mockImplementationOnce(() => {
            draw('y')
            return bounds
          })
      })
      button.dispatchEvent(touchEvent('touchmove', [{ clientX: 120, clientY: 150 }]))
      button.dispatchEvent(touchEvent('touchend', []))
      await nextTick()
      expect([button.style.left, button.style.top]).toEqual(['70px', '140px'])
    } finally {
      render(null, host)
    }
  })

  it('does not emit onClick after a drag move', async () => {
    const wrapper = mount(SeeFab, { props: { isDraggable: true } })
    const el = wrapper.find('.see-fab').element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 200, clientY: 400 }]))
    el.dispatchEvent(touchEvent('touchmove', [{ clientX: 180, clientY: 380 }]))
    el.dispatchEvent(touchEvent('touchend', [{ clientX: 180, clientY: 380 }]))
    await nextTick()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeFalsy()
  })
  it('coalesces rapid fab drag position updates to one frame', async () => {
    const wrapper = mount(SeeFab, { props: { isDraggable: true, isMagnet: false, position: 'right-bottom' } })
    const el = wrapper.find('.see-fab').element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 300, clientY: 500 }]))
    for (let i = 0; i < 30; i++) {
      el.dispatchEvent(touchEvent('touchmove', [{ clientX: 300 - i * 4, clientY: 500 - i }]))
    }
    await flushFrame()
    const style = wrapper.find('.see-fab').attributes('style') || ''
    // after flush, left/top should be applied (drag mode)
    expect(style).toMatch(/left:\s*\d+px/)
    expect(style).toMatch(/top:\s*\d+px/)
    el.dispatchEvent(touchEvent('touchend', [{ clientX: 180, clientY: 470 }]))
    await nextTick()
    expect(wrapper.emitted('onDragEnd')).toBeTruthy()
    wrapper.unmount()
  })
})

describe('SeeFab drag lock, cleanup and keyboard', () => {
  const frame = async () => {
    await new Promise<void>((resolve) => {
      raf(() => resolve())
    })
    await nextTick()
  }
  beforeEach(() => {
    vi.stubGlobal('uni', {
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667, screenWidth: 375, screenHeight: 667 })
    })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const drag = async (w: ReturnType<typeof mount>) => {
    const el = w.find('.see-fab').element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 200, clientY: 400 }]))
    el.dispatchEvent(touchEvent('touchmove', [{ clientX: 150, clientY: 380 }]))
    el.dispatchEvent(touchEvent('touchend', [{ clientX: 150, clientY: 380 }]))
    await nextTick()
  }

  it('only suppresses the trailing tap after a drag, then clicks work again', async () => {
    const w = mount(SeeFab, { props: { isDraggable: true } })
    await drag(w)
    await w.trigger('tap')
    expect(w.emitted('onClick')).toBeUndefined()
    await w.trigger('tap')
    expect(w.emitted('onClick')).toHaveLength(1)
    w.unmount()
  })

  it('is focusable and activates with Enter or Space on H5', async () => {
    const w = mount(SeeFab)
    const root = w.find('.see-fab')
    expect(root.attributes('tabindex')).toBe('0')
    await root.trigger('keydown', { key: 'Enter' })
    await root.trigger('keydown', { key: ' ' })
    expect(w.emitted('onClick')).toHaveLength(2)
    await root.trigger('keydown', { key: 'a' })
    expect(w.emitted('onClick')).toHaveLength(2)
    w.unmount()

    const d = mount(SeeFab, { props: { isDisabled: true } })
    expect(d.find('.see-fab').attributes('tabindex')).toBe('-1')
    await d.find('.see-fab').trigger('keydown', { key: 'Enter' })
    expect(d.emitted('onClick')).toBeUndefined()
    d.unmount()
  })

  it('activates with keyboard even when a drag left no trailing tap', async () => {
    const w = mount(SeeFab, { props: { isDraggable: true } })
    await drag(w)
    await w.find('.see-fab').trigger('keydown', { key: 'Enter' })
    expect(w.emitted('onClick')).toHaveLength(1)
    w.unmount()
  })

  it('cancels a pending drag frame on unmount', async () => {
    const w = mount(SeeFab, { props: { isDraggable: true, isMagnet: false } })
    const el = w.find('.see-fab').element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 300, clientY: 500 }]))
    el.dispatchEvent(touchEvent('touchmove', [{ clientX: 200, clientY: 450 }]))
    const cancel = vi.spyOn(globalThis, 'cancelAnimationFrame')
    w.unmount()
    expect(cancel).toHaveBeenCalled()
    cancel.mockRestore()
  })

  it('cancels a pending drag frame and ignores later moves when disabled mid-drag', async () => {
    const w = mount(SeeFab, { props: { isDraggable: true, isMagnet: false } })
    const el = w.find('.see-fab').element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 300, clientY: 500 }]))
    el.dispatchEvent(touchEvent('touchmove', [{ clientX: 200, clientY: 450 }]))
    const cancel = vi.spyOn(globalThis, 'cancelAnimationFrame')
    await w.setProps({ isDisabled: true })
    expect(cancel).toHaveBeenCalled()
    cancel.mockRestore()
    await frame()
    const style = w.find('.see-fab').attributes('style') || ''
    expect(style).not.toMatch(/left:\s*\d/)
    el.dispatchEvent(touchEvent('touchend', [{ clientX: 200, clientY: 450 }]))
    await nextTick()
    expect(w.emitted('onDragEnd')).toBeUndefined()
    w.unmount()
  })

  it('ignores empty touch lists on start and move', async () => {
    const w = mount(SeeFab, { props: { isDraggable: true, isMagnet: false } })
    const el = w.find('.see-fab').element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', []))
    el.dispatchEvent(touchEvent('touchmove', []))
    await frame()
    expect(w.find('.see-fab').attributes('style') || '').not.toMatch(/left:\s*\d/)
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 300, clientY: 500 }]))
    el.dispatchEvent(touchEvent('touchmove', []))
    await frame()
    el.dispatchEvent(touchEvent('touchend', []))
    await nextTick()
    expect(w.emitted('onDragEnd')).toBeUndefined()
    w.unmount()
  })
})
