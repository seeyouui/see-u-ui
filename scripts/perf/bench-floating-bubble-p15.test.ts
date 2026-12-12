import { describe, it, expect } from 'vitest'
import { mount, config } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeFloatingBubble from '../../uni_modules/see-u-ui/components/see-floating-bubble/see-floating-bubble.vue'

config.global.stubs = { transition: false }

const touchEvent = (type: string, touches: Array<{ clientX: number; clientY: number }>) => {
  const event = new Event(type, { bubbles: true, cancelable: true }) as Event & {
    touches: typeof touches
  }
  Object.defineProperty(event, 'touches', { value: touches })
  Object.defineProperty(event, 'changedTouches', { value: touches })
  return event
}

const flushFrame = async () => {
  await new Promise<void>((resolve) => raf(() => resolve()))
  await nextTick()
}

describe('floating-bubble gesture p15', () => {
  it('coalesces 60 touchmoves to far fewer update:offset emits', async () => {
    const wrapper = mount(SeeFloatingBubble, {
      props: { left: 40, top: 80, magnetic: false }
    })
    const el = wrapper.find('.see-floating-bubble').element as HTMLElement
    el.dispatchEvent(touchEvent('touchstart', [{ clientX: 40, clientY: 80 }]))
    const MOVES = 60
    for (let i = 1; i <= MOVES; i++) {
      el.dispatchEvent(touchEvent('touchmove', [{ clientX: 40 + i, clientY: 80 + (i % 3) }]))
    }
    await flushFrame()
    // drain a couple frames in case multiple rafs scheduled across ticks
    await flushFrame()
    const emits = wrapper.emitted('update:offset')?.length ?? 0
    console.log('gesture update:offset', { moves: MOVES, emits, reduction: (MOVES / Math.max(emits, 1)).toFixed(1) + 'x' })
    expect(emits).toBeGreaterThan(0)
    expect(emits).toBeLessThan(MOVES / 2)
    el.dispatchEvent(touchEvent('touchend', [{ clientX: 100, clientY: 80 }]))
    wrapper.unmount()
  }, 30000)
})
