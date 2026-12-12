import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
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
