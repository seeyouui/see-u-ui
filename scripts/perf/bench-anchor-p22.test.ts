import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeAnchor from '../../uni_modules/see-u-ui/components/see-anchor/see-anchor.vue'

const flushFrame = async () => {
  await new Promise<void>((resolve) => raf(() => resolve()))
  await nextTick()
}

describe('anchor scroll p22', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', { pageScrollTo: vi.fn() })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('coalesces scroll active picking and keeps final active', async () => {
    const ids = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8']
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i]
      const el = document.createElement('div')
      el.id = id
      // progressive tops so last scroll settles on s8
      Object.defineProperty(el, 'getBoundingClientRect', {
        value: () => ({
          top: (i + 1) * 40 - 360,
          bottom: (i + 1) * 40 - 320,
          left: 0,
          right: 0,
          width: 100,
          height: 40,
          x: 0,
          y: 0,
          toJSON: () => ({})
        })
      })
      document.body.appendChild(el)
    }

    const spy = vi.spyOn(document, 'getElementById')
    const wrapper = mount(SeeAnchor, {
      attachTo: document.body,
      props: {
        items: ids.map((id) => ({ href: '#' + id, title: id }))
      }
    })
    await nextTick()
    await flushFrame()
    spy.mockClear()

    for (let i = 0; i < 40; i++) {
      window.dispatchEvent(new Event('scroll'))
      await nextTick()
    }
    await flushFrame()
    await flushFrame()

    const calls = spy.mock.calls.length
    console.log('anchor scroll after', { getElementByIdCalls: calls, active: wrapper.find('.see-anchor__item--active').text() })
    // 40 scrolls × 8 ids = 320 before; after coalesce expect one frame (~8)
    expect(calls).toBeLessThan(24)
    expect(wrapper.find('.see-anchor__item--active').text()).toContain('s8')
    wrapper.unmount()
  })
})
