/**
 * SeeVirtualList 微信小程序（MP-WEIXIN）专项测试
 * 验证触边防抖定时器可清理、卸载后不再回写 ready 标志
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeVirtualList from '../../uni_modules/see-u-ui/components/see-virtual-list/see-virtual-list.vue'

const list = Array.from({ length: 40 }, (_, i) => ({ id: i, title: 'item-' + i }))

describe('SeeVirtualList (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('触底防抖：300ms 内重复 scrolltolower 只 emit 一次', async () => {
    const wrapper = mount(SeeVirtualList, {
      props: { list, itemHeight: 44, height: 200 }
    })
    await nextTick()
    const scroller = wrapper.find('.see-virtual-list__scroll')
    await scroller.trigger('scrolltolower')
    await scroller.trigger('scrolltolower')
    expect((wrapper.emitted('onScrollToLower') || []).length).toBe(1)
    vi.advanceTimersByTime(300)
    await nextTick()
    await scroller.trigger('scrolltolower')
    expect((wrapper.emitted('onScrollToLower') || []).length).toBe(2)
  })

  it('触顶防抖：300ms 内重复 scrolltoupper 只 emit 一次', async () => {
    const wrapper = mount(SeeVirtualList, {
      props: { list, itemHeight: 44, height: 200 }
    })
    await nextTick()
    const scroller = wrapper.find('.see-virtual-list__scroll')
    await scroller.trigger('scrolltoupper')
    await scroller.trigger('scrolltoupper')
    expect((wrapper.emitted('onScrollToUpper') || []).length).toBe(1)
    vi.advanceTimersByTime(300)
    await nextTick()
    await scroller.trigger('scrolltoupper')
    expect((wrapper.emitted('onScrollToUpper') || []).length).toBe(2)
  })

  it('卸载后清理触边定时器，推进时间不抛错', async () => {
    const wrapper = mount(SeeVirtualList, {
      props: { list, itemHeight: 44, height: 200 }
    })
    await nextTick()
    await wrapper.find('.see-virtual-list__scroll').trigger('scrolltolower')
    await wrapper.find('.see-virtual-list__scroll').trigger('scrolltoupper')
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(1000)
    }).not.toThrow()
  })

  it('空列表渲染 empty 插槽区域', async () => {
    const wrapper = mount(SeeVirtualList, {
      props: { list: [], itemHeight: 44, height: 200 },
      slots: { empty: '<text class="empty-slot">empty</text>' }
    })
    await nextTick()
    expect(wrapper.find('.empty-slot').exists()).toBe(true)
  })
})
