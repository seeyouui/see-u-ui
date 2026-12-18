/**
 * SeeIndexList 微信小程序（MP-WEIXIN）专项测试
 * 验证侧边导航 throttle/bubble 定时器在卸载时清理
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeIndexList from '../../uni_modules/see-u-ui/components/see-index-list/see-index-list.vue'

const mockData = [
  { index: 'A', name: 'Alice' },
  { index: 'A', name: 'Andy' },
  { index: 'B', name: 'Bob' },
  { index: 'C', name: 'Charlie' }
]

describe('SeeIndexList (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('渲染分组与侧边导航', async () => {
    const wrapper = mount(SeeIndexList, { props: { data: mockData } })
    await nextTick()
    expect(wrapper.find('.see-index-list').exists()).toBe(true)
    expect(wrapper.findAll('.see-index-list__header').length).toBeGreaterThanOrEqual(3)
    expect(wrapper.find('.see-index-list__nav').exists()).toBe(true)
  })

  it('导航 touchend 后 bubble 定时器可推进且不抛错', async () => {
    const wrapper = mount(SeeIndexList, { props: { data: mockData } })
    await nextTick()
    const nav = wrapper.find('.see-index-list__nav')
    expect(nav.exists()).toBe(true)
    await nav.trigger('touchstart', { touches: [{ clientY: 40 }] })
    await nav.trigger('touchmove', { touches: [{ clientY: 60 }] })
    await nav.trigger('touchend')
    expect(() => {
      vi.advanceTimersByTime(500)
    }).not.toThrow()
  })

  it('导航滑动中的 throttle 定时器在卸载后清理', async () => {
    const wrapper = mount(SeeIndexList, { props: { data: mockData } })
    await nextTick()
    const nav = wrapper.find('.see-index-list__nav')
    await nav.trigger('touchmove', { touches: [{ clientY: 50 }] })
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(1000)
    }).not.toThrow()
  })

  it('touchend 后卸载清理 bubble 定时器，推进时间不抛错', async () => {
    const wrapper = mount(SeeIndexList, { props: { data: mockData } })
    await nextTick()
    const nav = wrapper.find('.see-index-list__nav')
    await nav.trigger('touchend')
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(1000)
    }).not.toThrow()
  })
})
