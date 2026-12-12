import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeSlider from '../../uni_modules/see-u-ui/components/see-slider/see-slider.vue'

function stubRect() {
  ;(HTMLElement.prototype as any).getBoundingClientRect = function () {
    return { left: 0, top: 0, right: 300, bottom: 40, width: 300, height: 40, x: 0, y: 0, toJSON() {} }
  }
}

const flushFrame = async () => {
  await new Promise<void>((resolve) => raf(() => resolve()))
  await nextTick()
}

describe('slider gesture p17', () => {
  it('coalesces 60 touchmoves', async () => {
    stubRect()
    const wrapper = mount(SeeSlider, { props: { modelValue: 10 }, attachTo: document.body })
    await nextTick()
    const track = wrapper.find('.see-slider__track')
    await track.trigger('touchstart', { touches: [{ clientX: 30, clientY: 5 }] })
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    const afterStart = wrapper.emitted('update:modelValue')?.length ?? 0
    for (let i = 1; i <= 60; i++) {
      await track.trigger('touchmove', { touches: [{ clientX: 30 + i * 2, clientY: 5 }] })
    }
    await flushFrame()
    await flushFrame()
    const afterMoves = wrapper.emitted('update:modelValue')?.length ?? 0
    await track.trigger('touchend')
    await nextTick()
    const end = wrapper.emitted('update:modelValue')?.at(-1)
    console.log('slider gesture', {
      afterStart,
      moveEmits: afterMoves - afterStart,
      total: wrapper.emitted('update:modelValue')?.length ?? 0,
      end,
      dragEnd: wrapper.emitted('onDragEnd')?.length ?? 0
    })
    expect(afterMoves - afterStart).toBeLessThan(15)
    wrapper.unmount()
  })
})
