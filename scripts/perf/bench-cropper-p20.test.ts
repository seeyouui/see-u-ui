import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeImgCropper from '../../uni_modules/see-u-ui/components/see-img-cropper/see-img-cropper.vue'

const touchEvent = (type: string, touches: Array<{ clientX: number; clientY: number }>) => {
  const event = new Event(type, { bubbles: true, cancelable: true }) as Event & { touches: typeof touches }
  Object.defineProperty(event, 'touches', { value: touches })
  Object.defineProperty(event, 'changedTouches', { value: touches })
  return event
}
const flushFrame = async () => {
  await new Promise<void>((resolve) => raf(() => resolve()))
  await nextTick()
}

describe('cropper pinch p20', () => {
  it('coalesces pinch style updates', async () => {
    mount(SeeImgCropper, {
      props: { show: true, src: 'https://www.seeuui.cn/logo.png', maxZoom: 4 },
      attachTo: document.body
    })
    await nextTick()
    await new Promise((r) => setTimeout(r, 40))
    const wrap = document.body.querySelector('.see-img-cropper__canvas-wrap') as HTMLElement
    const img = document.body.querySelector('.see-img-cropper__image') as HTMLElement
    let mutations = 0
    const obs = new MutationObserver((records) => {
      mutations += records.length
    })
    obs.observe(img, { attributes: true, attributeFilter: ['style'] })
    wrap.dispatchEvent(
      touchEvent('touchstart', [
        { clientX: 0, clientY: 0 },
        { clientX: 40, clientY: 0 }
      ])
    )
    const MOVES = 40
    for (let i = 1; i <= MOVES; i++) {
      wrap.dispatchEvent(
        touchEvent('touchmove', [
          { clientX: 0, clientY: 0 },
          { clientX: 40 + i, clientY: 0 }
        ])
      )
      await nextTick()
    }
    await flushFrame()
    await flushFrame()
    obs.disconnect()
    console.log('cropper pinch after', { moves: MOVES, mutations, style: img.getAttribute('style') })
    expect(mutations).toBeLessThan(20)
  })
})
