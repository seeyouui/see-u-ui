import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeImagePreview from '../../uni_modules/see-u-ui/components/see-image-preview/see-image-preview.vue'

const images = ['https://example.com/a.png', 'https://example.com/b.png', 'https://example.com/c.png']

describe('SeeImagePreview', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    vi.useFakeTimers()
  })

  it('renders dialog with index and close when shown', async () => {
    mount(SeeImagePreview, {
      props: { show: true, images, startPosition: 1 },
      attachTo: document.body
    })
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()

    const root = document.body.querySelector('.see-image-preview') as HTMLElement
    expect(root).toBeTruthy()
    expect(root.getAttribute('role')).toBe('dialog')
    expect(root.getAttribute('aria-modal')).toBe('true')

    const index = document.body.querySelector('.see-image-preview__index-text') as HTMLElement
    expect(index?.textContent?.replace(/\s+/g, ' ').trim()).toBe('2 / 3')

    const close = document.body.querySelector('.see-image-preview__close') as HTMLElement
    expect(close).toBeTruthy()
    expect(close.getAttribute('role')).toBe('button')
  })

  it('emits onChange when swiper changes', async () => {
    const wrapper = mount(SeeImagePreview, {
      props: { show: true, images, startPosition: 0 },
      attachTo: document.body
    })
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()

    const swiper = wrapper.findComponent({ name: 'uni-swiper' })
    expect(swiper.exists()).toBe(true)
    await swiper.trigger('change', { detail: { current: 2 } })
    expect(wrapper.emitted('onChange')?.[0]).toEqual([2])
  })

  it('close button emits update:show false and onClose', async () => {
    const wrapper = mount(SeeImagePreview, {
      props: { show: true, images },
      attachTo: document.body
    })
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()

    const close = document.body.querySelector('.see-image-preview__close') as HTMLElement
    close.dispatchEvent(new Event('tap', { bubbles: true }))
    close.click()
    await nextTick()

    if (!wrapper.emitted('update:show')) {
      const node = wrapper.find('.see-image-preview__close')
      if (node.exists()) await node.trigger('tap')
    }

    expect(wrapper.emitted('update:show')?.[0]).toEqual([false])
    expect(wrapper.emitted('onClose')).toBeTruthy()
  })

  it('hides index and close when disabled', async () => {
    mount(SeeImagePreview, {
      props: {
        show: true,
        images,
        isShowIndex: false,
        isShowCloseBtn: false
      },
      attachTo: document.body
    })
    await nextTick()
    vi.advanceTimersByTime(20)
    await nextTick()

    expect(document.body.querySelector('.see-image-preview__index')).toBeFalsy()
    expect(document.body.querySelector('.see-image-preview__close')).toBeFalsy()
  })
})
