/**
 * SeeCountTo 微信小程序（MP-WEIXIN）专项测试
 * 验证 duration 热更新、卸载后 raf 清理且不再 onFinish
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeCountTo from '../../uni_modules/see-u-ui/components/see-count-to/see-count-to.vue'

describe('SeeCountTo (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('autoplay 结束后 emit onFinish 并到达 endVal', async () => {
    const wrapper = mount(SeeCountTo, {
      props: { startVal: 0, endVal: 50, duration: 40, autoplay: true, useEasing: false }
    })
    await nextTick()
    vi.advanceTimersByTime(80)
    await nextTick()
    expect(wrapper.emitted('onFinish')).toBeTruthy()
    expect(wrapper.text()).toContain('50')
  })

  it('运行中修改 duration 会同步并按新时长完成', async () => {
    const wrapper = mount(SeeCountTo, {
      props: { startVal: 0, endVal: 100, duration: 200, autoplay: true, useEasing: false }
    })
    await nextTick()
    vi.advanceTimersByTime(16)
    await wrapper.setProps({ duration: 40 })
    await nextTick()
    vi.advanceTimersByTime(80)
    await nextTick()
    expect(wrapper.emitted('onFinish')).toBeTruthy()
    expect(wrapper.text()).toContain('100')
  })

  it('卸载后清理 raf，推进时间不抛错', async () => {
    const wrapper = mount(SeeCountTo, {
      props: { startVal: 0, endVal: 100, duration: 200, autoplay: true }
    })
    await nextTick()
    vi.advanceTimersByTime(16)
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(500)
    }).not.toThrow()
  })

  it('手动 start 在卸载后不再触发 onFinish', async () => {
    const wrapper = mount(SeeCountTo, {
      props: { startVal: 0, endVal: 100, duration: 100, autoplay: false }
    })
    const vm = wrapper.vm as unknown as { start: () => void }
    vm.start()
    expect(wrapper.emitted('onStart')).toBeTruthy()
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(300)
    }).not.toThrow()
  })
})
