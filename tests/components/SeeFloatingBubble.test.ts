import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeFloatingBubble from '../../uni_modules/see-u-ui/components/see-floating-bubble/see-floating-bubble.vue'

const touchEvent = (type: string, touches: Array<{ clientX: number; clientY: number }>) => {
  const event = new Event(type, { bubbles: true, cancelable: true }) as Event & {
    touches: typeof touches
  }
  Object.defineProperty(event, 'touches', { value: touches })
  Object.defineProperty(event, 'changedTouches', { value: touches })
  return event
}

describe('SeeFloatingBubble', () => {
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

  it('renders default bubble with a11y role', () => {
    const wrapper = mount(SeeFloatingBubble)
    const root = wrapper.find('.see-floating-bubble')
    expect(root.exists()).toBe(true)
    expect(root.attributes('role')).toBe('button')
    expect(root.attributes('aria-label')).toBe('浮动气泡')
    expect(root.classes()).toContain('see-floating-bubble--draggable')
    expect(root.text()).toContain('💬')
  })

  it('places near bottom-right by default', () => {
    const wrapper = mount(SeeFloatingBubble)
    const style = wrapper.find('.see-floating-bubble').attributes('style') || ''
    // size 96rpx on 375 => 48px; right/bottom 24 => x=375-48-24=303, y=667-48-24=595
    expect(style).toContain('left: 303px')
    expect(style).toContain('top: 595px')
  })

  it('emits onClick and respects isDisabled', async () => {
    const wrapper = mount(SeeFloatingBubble)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()

    const disabled = mount(SeeFloatingBubble, { props: { isDisabled: true } })
    await disabled.trigger('tap')
    expect(disabled.emitted('onClick')).toBeFalsy()
    expect(disabled.find('.see-floating-bubble').attributes('aria-disabled')).toBe('true')
  })

  it('locks drag when axis is lock', async () => {
    const wrapper = mount(SeeFloatingBubble, { props: { axis: 'lock', left: 40, top: 80 } })
    const root = wrapper.find('.see-floating-bubble')
    expect(root.classes()).not.toContain('see-floating-bubble--draggable')
    const el = root.element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 40, clientY: 80 }]))
    el.dispatchEvent(touchEvent('touchmove', [{ clientX: 120, clientY: 160 }]))
    el.dispatchEvent(touchEvent('touchend', [{ clientX: 120, clientY: 160 }]))
    await nextTick()
    expect(wrapper.emitted('onOffsetChange')).toBeFalsy()
    const style = root.attributes('style') || ''
    expect(style).toContain('left: 40px')
    expect(style).toContain('top: 80px')
  })

  it('drags and magnets on x axis, emits offset events', async () => {
    const wrapper = mount(SeeFloatingBubble, {
      props: { magnetic: 'x', gap: 16, left: 300, top: 200 }
    })
    const el = wrapper.find('.see-floating-bubble').element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 300, clientY: 200 }]))
    el.dispatchEvent(touchEvent('touchmove', [{ clientX: 40, clientY: 210 }]))
    await nextTick()
    el.dispatchEvent(touchEvent('touchend', [{ clientX: 40, clientY: 210 }]))
    await nextTick()

    const end = wrapper.emitted('onOffsetChange')?.[0]?.[0] as { x: number; y: number }
    expect(end).toBeTruthy()
    expect(end.x).toBe(16)
    expect(typeof end.y).toBe('number')
    expect(wrapper.emitted('update:offset')).toBeTruthy()
  })

  it('does not emit onClick after a drag move', async () => {
    const wrapper = mount(SeeFloatingBubble, { props: { left: 200, top: 300 } })
    const el = wrapper.find('.see-floating-bubble').element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 200, clientY: 300 }]))
    el.dispatchEvent(touchEvent('touchmove', [{ clientX: 180, clientY: 280 }]))
    el.dispatchEvent(touchEvent('touchend', [{ clientX: 180, clientY: 280 }]))
    await nextTick()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeFalsy()
  })

  it('honors controlled offset prop', async () => {
    const wrapper = mount(SeeFloatingBubble, {
      props: { offset: { x: 12, y: 34 } }
    })
    let style = wrapper.find('.see-floating-bubble').attributes('style') || ''
    expect(style).toContain('left: 12px')
    expect(style).toContain('top: 34px')
    await wrapper.setProps({ offset: { x: 50, y: 60 } })
    style = wrapper.find('.see-floating-bubble').attributes('style') || ''
    expect(style).toContain('left: 50px')
    expect(style).toContain('top: 60px')
  })
  it('coalesces rapid touchmove update:offset to roughly one update per frame', async () => {
    const wrapper = mount(SeeFloatingBubble, { props: { left: 40, top: 80, magnetic: false } })
    const el = wrapper.find('.see-floating-bubble').element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 40, clientY: 80 }]))
    for (let i = 1; i <= 30; i++) {
      el.dispatchEvent(touchEvent('touchmove', [{ clientX: 40 + i * 2, clientY: 80 }]))
    }
    const before = wrapper.emitted('update:offset')?.length ?? 0
    await flushFrame()
    const after = wrapper.emitted('update:offset')?.length ?? 0
    // 30 moves; coalesced via rAF
    expect(after).toBeLessThan(15)
    expect(after).toBeGreaterThan(0)
    expect(after).toBeGreaterThanOrEqual(before)
    el.dispatchEvent(touchEvent('touchend', [{ clientX: 100, clientY: 80 }]))
    await nextTick()
    wrapper.unmount()
  })

  it('allows subsequent click after suppressing the trailing post-drag tap', async () => {
    const wrapper = mount(SeeFloatingBubble, { props: { left: 200, top: 300 } })
    const el = wrapper.find('.see-floating-bubble').element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 200, clientY: 300 }]))
    el.dispatchEvent(touchEvent('touchmove', [{ clientX: 160, clientY: 260 }]))
    el.dispatchEvent(touchEvent('touchend', [{ clientX: 160, clientY: 260 }]))
    await nextTick()
    // 拖拽尾随 tap 被屏蔽
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeFalsy()
    // 后续独立点击（如鼠标或锁轴后轻触）应正常触发
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    wrapper.unmount()
  })

  it('supports keyboard activation (Enter/Space) and removes tabindex when disabled', async () => {
    const wrapper = mount(SeeFloatingBubble)
    expect(wrapper.attributes('tabindex')).toBe('0')
    await wrapper.trigger('keydown', { key: 'Enter' })
    await wrapper.trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('onClick')).toHaveLength(2)

    await wrapper.setProps({ isDisabled: true })
    expect(wrapper.attributes('tabindex')).toBe('-1')
    await wrapper.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('onClick')).toHaveLength(2)
    wrapper.unmount()
  })

  it('cancels pending moveRaf on unmount so update:offset is not emitted after teardown', async () => {
    const onUpdateOffset = vi.fn()
    const wrapper = mount(SeeFloatingBubble, {
      props: { left: 40, top: 80, magnetic: false, 'onUpdate:offset': onUpdateOffset } as never
    })
    const el = wrapper.find('.see-floating-bubble').element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 40, clientY: 80 }]))
    el.dispatchEvent(touchEvent('touchmove', [{ clientX: 90, clientY: 110 }]))
    const before = onUpdateOffset.mock.calls.length
    wrapper.unmount()
    await flushFrame()
    expect(onUpdateOffset.mock.calls.length).toBe(before)
  })
})
