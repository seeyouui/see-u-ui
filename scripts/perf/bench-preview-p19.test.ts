import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeImagePreview from '../../uni_modules/see-u-ui/components/see-image-preview/see-image-preview.vue'

const images = ['https://example.com/a.png']
const touchEvent = (type: string, touches: Array<{ clientX: number; clientY: number }>) => {
  const event = new Event(type, { bubbles: true, cancelable: true }) as Event & {
    touches: typeof touches
    changedTouches: typeof touches
  }
  Object.defineProperty(event, 'touches', { value: touches })
  Object.defineProperty(event, 'changedTouches', { value: touches })
  return event
}
const flushFrame = async () => {
  await new Promise<void>((resolve) => raf(() => resolve()))
  await nextTick()
}

describe('image preview gesture p19', () => {
  it('coalesces pinch style updates', async () => {
    mount(SeeImagePreview, {
      props: { show: true, images, isZoomable: true, maxZoom: 4 },
      attachTo: document.body
    })
    await nextTick()
    await new Promise((r) => setTimeout(r, 30))
    await nextTick()
    const zoom = document.body.querySelector('.see-image-preview__zoom') as HTMLElement
    let mutations = 0
    const obs = new MutationObserver((records) => {
      mutations += records.length
    })
    obs.observe(zoom, { attributes: true, attributeFilter: ['style'] })
    zoom.dispatchEvent(
      touchEvent('touchstart', [
        { clientX: 0, clientY: 0 },
        { clientX: 40, clientY: 0 }
      ])
    )
    const MOVES = 40
    for (let i = 1; i <= MOVES; i++) {
      zoom.dispatchEvent(
        touchEvent('touchmove', [
          { clientX: 0, clientY: 0 },
          { clientX: 40 + i * 2, clientY: 0 }
        ])
      )
      await nextTick()
    }
    await flushFrame()
    await flushFrame()
    const during = mutations
    zoom.dispatchEvent(touchEvent('touchend', []))
    await nextTick()
    obs.disconnect()
    console.log('preview pinch after', { moves: MOVES, during, mutations, style: zoom.getAttribute('style') })
    expect(during).toBeLessThan(10)
  })
})
