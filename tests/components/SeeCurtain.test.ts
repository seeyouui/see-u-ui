import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeCurtain from '../../uni_modules/see-u-ui/components/see-curtain/see-curtain.vue'

describe('SeeCurtain', () => {
  it('renders dialog when show=true', async () => {
    const wrapper = mount(SeeCurtain, { props: { show: true, src: 'https://a.png' } })
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    expect(wrapper.attributes('role')).toBe('dialog')
    expect(wrapper.attributes('aria-modal')).toBe('true')
    expect(wrapper.find('.see-curtain__image').exists()).toBe(true)
  })

  it('hides when show=false', async () => {
    const wrapper = mount(SeeCurtain, { props: { show: false } })
    await flushPromises()
    expect(wrapper.find('.see-curtain').exists()).toBe(false)
  })

  it('emits update:show on close button', async () => {
    const wrapper = mount(SeeCurtain, { props: { show: true, src: 'https://a.png' } })
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    await wrapper.find('.see-curtain__close--bottom').trigger('tap')
    expect(wrapper.emitted('update:show')?.[0]).toEqual([false])
    expect(wrapper.emitted('onClickClose')).toBeTruthy()
  })

  it('supports closePosition top-right', async () => {
    const wrapper = mount(SeeCurtain, {
      props: { show: true, src: 'https://a.png', closePosition: 'top-right' }
    })
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    expect(wrapper.find('.see-curtain__close--top-right').exists()).toBe(true)
  })

  it('closes on overlay when enabled', async () => {
    const wrapper = mount(SeeCurtain, {
      props: { show: true, src: 'https://a.png', isCloseOnClickOverlay: true }
    })
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    await wrapper.trigger('tap')
    expect(wrapper.emitted('update:show')?.[0]).toEqual([false])
  })

  it('emits onClick when content tapped', async () => {
    const wrapper = mount(SeeCurtain, { props: { show: true, src: 'https://a.png' } })
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    await wrapper.find('.see-curtain__body').trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })

  it('renders custom slot content', async () => {
    const wrapper = mount(SeeCurtain, {
      props: { show: true },
      slots: { default: '<text class="x">自定义</text>' }
    })
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    expect(wrapper.text()).toContain('自定义')
    expect(wrapper.find('.see-curtain__image').exists()).toBe(false)
  })

  it('hides close button when isShowCloseBtn=false', async () => {
    const wrapper = mount(SeeCurtain, {
      props: { show: true, src: 'https://a.png', isShowCloseBtn: false }
    })
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    expect(wrapper.find('.see-curtain__close').exists()).toBe(false)
  })

  describe('入场定时器与卸载清理回归', () => {
    it('快速 open→close 后 panel show 类不回弹', async () => {
      vi.useFakeTimers()
      try {
        const wrapper = mount(SeeCurtain, { props: { show: false, duration: 200 } })
        await wrapper.setProps({ show: true })
        await nextTick()
        await wrapper.setProps({ show: false })
        await nextTick()
        vi.advanceTimersByTime(50)
        await nextTick()
        expect(wrapper.find('.see-curtain__panel--show').exists()).toBe(false)
      } finally {
        vi.useRealTimers()
      }
    })

    it('卸载后不再触发 onClose', async () => {
      vi.useFakeTimers()
      try {
        const wrapper = mount(SeeCurtain, { props: { show: true, duration: 200 } })
        await nextTick()
        await wrapper.setProps({ show: false })
        await nextTick()
        wrapper.unmount()
        vi.advanceTimersByTime(500)
        expect(wrapper.emitted('onClose')).toBeUndefined()
      } finally {
        vi.useRealTimers()
      }
    })
  })
})
