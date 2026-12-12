import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeColorPicker from '../../uni_modules/see-u-ui/components/see-color-picker/see-color-picker.vue'

function stubRect() {
  ;(HTMLElement.prototype as any).getBoundingClientRect = function () {
    return { left: 0, top: 0, right: 200, bottom: 120, width: 200, height: 120, x: 0, y: 0, toJSON() {} }
  }
}

const flushFrame = async () => {
  await new Promise<void>((resolve) => raf(() => resolve()))
  await nextTick()
  await Promise.resolve()
}

describe('color picker gesture p18', () => {
  it('coalesces panel touchmoves', async () => {
    stubRect()
    const wrapper = mount(SeeColorPicker, { props: { modelValue: '#3c9cff' }, attachTo: document.body })
    await nextTick()
    const panel = wrapper.find('.see-color-picker__panel')
    await panel.trigger('touchstart', { touches: [{ clientX: 20, clientY: 20 }] })
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    const afterStart = wrapper.emitted('update:modelValue')?.length ?? 0
    for (let i = 1; i <= 40; i++) {
      await panel.trigger('touchmove', { touches: [{ clientX: 20 + i, clientY: 20 + (i % 5) }] })
    }
    await flushFrame()
    await flushFrame()
    await new Promise((r) => setTimeout(r, 20))
    const afterMoves = wrapper.emitted('update:modelValue')?.length ?? 0
    await panel.trigger('touchend', { changedTouches: [{ clientX: 60, clientY: 20 }] })
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    console.log('color gesture', {
      afterStart,
      moveEmits: afterMoves - afterStart,
      total: wrapper.emitted('update:modelValue')?.length ?? 0,
      last: wrapper.emitted('update:modelValue')?.at(-1),
      finish: wrapper.emitted('onFinish')?.length ?? 0
    })
    expect(afterMoves - afterStart).toBeLessThan(10)
    wrapper.unmount()
  })
})
