import { describe, it, expect } from 'vitest'
import { mount, config } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeFloatingPanel from '../../uni_modules/see-u-ui/components/see-floating-panel/see-floating-panel.vue'

config.global.stubs = { transition: false }

const flushFrame = async () => {
  await new Promise<void>((resolve) => raf(() => resolve()))
  await nextTick()
}

describe('floating-panel gesture p16', () => {
  it('coalesces 60 touchmoves to far fewer update:height emits', async () => {
    const wrapper = mount(SeeFloatingPanel, {
      props: { anchors: [100, 500], height: 100 }
    })
    await nextTick()
    const header = wrapper.find('.see-floating-panel__header')
    await header.trigger('touchstart', { touches: [{ clientY: 600 }] })
    const MOVES = 60
    for (let i = 1; i <= MOVES; i++) {
      await header.trigger('touchmove', { touches: [{ clientY: 600 - i * 3 }] })
    }
    await flushFrame()
    await flushFrame()
    const emits = wrapper.emitted('update:height')?.length ?? 0
    console.log('gesture update:height', { moves: MOVES, emits, reduction: (MOVES / Math.max(emits, 1)).toFixed(1) + 'x' })
    expect(emits).toBeGreaterThan(0)
    expect(emits).toBeLessThan(MOVES / 2)
    await header.trigger('touchend', { changedTouches: [{ clientY: 420 }] })
    wrapper.unmount()
  }, 30000)
})
