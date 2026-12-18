import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeTransition from '../../uni_modules/see-u-ui/components/see-transition/see-transition.vue'

describe('SeeTransition', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('does not mount content when hidden by default', () => {
    const wrapper = mount(SeeTransition, {
      props: { show: false },
      slots: { default: '<view class="inner">hi</view>' }
    })
    expect(wrapper.find('.inner').exists()).toBe(false)
  })

  it('shows content immediately when show=true without appear', async () => {
    const wrapper = mount(SeeTransition, {
      props: { show: true, isAppear: false },
      slots: { default: '<view class="inner">hi</view>' }
    })
    await nextTick()
    expect(wrapper.find('.see-transition').exists()).toBe(true)
    expect(wrapper.text()).toContain('hi')
  })

  it('plays enter animation classes when show becomes true', async () => {
    const wrapper = mount(SeeTransition, {
      props: { show: false, name: 'fade', duration: 300 },
      slots: { default: 'X' }
    })
    await wrapper.setProps({ show: true })
    await nextTick()
    expect(wrapper.find('.see-tr-fade-enter-active').exists()).toBe(true)
    expect(wrapper.emitted('onBeforeEnter')).toBeTruthy()
    vi.advanceTimersByTime(300)
    await flushPromises()
    expect(wrapper.emitted('onAfterEnter')).toBeTruthy()
    expect(wrapper.find('.see-tr-fade-enter-active').exists()).toBe(false)
  })

  it('plays leave then unmounts when isDestroyOnHide', async () => {
    const wrapper = mount(SeeTransition, {
      props: { show: true, duration: 200 },
      slots: { default: 'Y' }
    })
    await nextTick()
    await wrapper.setProps({ show: false })
    await nextTick()
    expect(wrapper.find('.see-tr-fade-leave-active').exists()).toBe(true)
    expect(wrapper.emitted('onBeforeLeave')).toBeTruthy()
    vi.advanceTimersByTime(200)
    await flushPromises()
    expect(wrapper.emitted('onAfterLeave')).toBeTruthy()
    expect(wrapper.find('.see-transition').exists()).toBe(false)
  })

  it('keeps mounted when isDestroyOnHide=false', async () => {
    const wrapper = mount(SeeTransition, {
      props: { show: true, isDestroyOnHide: false, duration: 100 },
      slots: { default: 'Z' }
    })
    await nextTick()
    await wrapper.setProps({ show: false })
    vi.advanceTimersByTime(100)
    await flushPromises()
    expect(wrapper.find('.see-transition').exists()).toBe(true)
  })

  it('supports duration object and expose enter/leave', async () => {
    const wrapper = mount(SeeTransition, {
      props: { show: false, duration: { enter: 50, leave: 80 }, name: 'zoom' },
      slots: { default: 'Q' }
    })
    const exp = wrapper.vm as unknown as { enter: () => void; leave: () => void }
    exp.enter()
    await nextTick()
    expect(wrapper.find('.see-tr-zoom-enter-active').exists()).toBe(true)
    vi.advanceTimersByTime(50)
    await flushPromises()
    exp.leave()
    await nextTick()
    expect(wrapper.find('.see-tr-zoom-leave-active').exists()).toBe(true)
    vi.advanceTimersByTime(80)
    await flushPromises()
    expect(wrapper.find('.see-transition').exists()).toBe(false)
  })

  describe('卸载清理', () => {
    it('进入动画中卸载会清理定时器，推进时间不抛错', async () => {
      const wrapper = mount(SeeTransition, {
        props: { show: true, duration: 300, isAppear: true }
      })
      await nextTick()
      expect(wrapper.emitted('onBeforeEnter')).toBeTruthy()
      wrapper.unmount()
      expect(() => {
        vi.advanceTimersByTime(500)
      }).not.toThrow()
    })

    it('离开动画中卸载会清理定时器，推进时间不抛错', async () => {
      const wrapper = mount(SeeTransition, {
        props: { show: true, duration: 200 }
      })
      await nextTick()
      await wrapper.setProps({ show: false })
      await nextTick()
      expect(wrapper.emitted('onBeforeLeave')).toBeTruthy()
      wrapper.unmount()
      expect(() => {
        vi.advanceTimersByTime(500)
      }).not.toThrow()
    })
  })
})
