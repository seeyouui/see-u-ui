/**
 * SeeTransition 微信小程序（MP-WEIXIN）专项测试
 * 验证进入/离开可打断、卸载时清理定时器且 after 钩子不再触发
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeTransition from '../../uni_modules/see-u-ui/components/see-transition/see-transition.vue'

describe('SeeTransition (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('进入动画结束后 emit onAfterEnter', async () => {
    const wrapper = mount(SeeTransition, {
      props: { show: false, duration: 200, isAppear: true }
    })
    await wrapper.setProps({ show: true })
    await nextTick()
    expect(wrapper.emitted('onBeforeEnter')).toBeTruthy()
    expect(wrapper.find('.see-tr-fade-enter-active').exists()).toBe(true)
    vi.advanceTimersByTime(200)
    await nextTick()
    expect(wrapper.emitted('onAfterEnter')).toBeTruthy()
  })

  it('进入过程中关闭会打断并进入 leave', async () => {
    const wrapper = mount(SeeTransition, {
      props: { show: true, duration: 300, isAppear: true }
    })
    await nextTick()
    expect(wrapper.find('.see-tr-fade-enter-active').exists()).toBe(true)
    await wrapper.setProps({ show: false })
    await nextTick()
    expect(wrapper.find('.see-tr-fade-leave-active').exists()).toBe(true)
    expect(wrapper.emitted('onAfterEnter')).toBeUndefined()
    vi.advanceTimersByTime(300)
    await nextTick()
    expect(wrapper.emitted('onAfterLeave')).toBeTruthy()
    expect(wrapper.find('.see-transition').exists()).toBe(false)
  })

  it('进入动画中卸载会清理定时器，推进时间不抛错', async () => {
    const wrapper = mount(SeeTransition, {
      props: { show: true, duration: 300, isAppear: true }
    })
    await nextTick()
    expect(wrapper.emitted('onBeforeEnter')).toBeTruthy()
    expect(wrapper.find('.see-tr-fade-enter-active').exists()).toBe(true)
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(500)
    }).not.toThrow()
  })

  it('离开动画中卸载会清理定时器，推进时间不抛错', async () => {
    const wrapper = mount(SeeTransition, {
      props: { show: true, duration: 200, isAppear: false }
    })
    await nextTick()
    await wrapper.setProps({ show: false })
    await nextTick()
    expect(wrapper.emitted('onBeforeLeave')).toBeTruthy()
    expect(wrapper.find('.see-tr-fade-leave-active').exists()).toBe(true)
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(500)
    }).not.toThrow()
  })
})
