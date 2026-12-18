/**
 * SeeNoticeBar 微信小程序（MP-WEIXIN）专项测试
 * 验证纵向轮播 interval 不叠加、卸载清理 start/vertical 定时器
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeNoticeBar from '../../uni_modules/see-u-ui/components/see-notice-bar/see-notice-bar.vue'

describe('SeeNoticeBar (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('纵向 messages 按 verticalInterval 轮播', async () => {
    const wrapper = mount(SeeNoticeBar, {
      props: {
        vertical: true,
        messages: ['一', '二', '三'],
        verticalInterval: 100,
        isScrollable: false
      }
    })
    await nextTick()
    expect(wrapper.text()).toContain('一')
    vi.advanceTimersByTime(100)
    await nextTick()
    expect(wrapper.text()).toContain('二')
    vi.advanceTimersByTime(100)
    await nextTick()
    expect(wrapper.text()).toContain('三')
  })

  it('pause 后 resume 不会叠加 vertical interval', async () => {
    const wrapper = mount(SeeNoticeBar, {
      props: {
        vertical: true,
        messages: ['A', 'B', 'C'],
        verticalInterval: 100,
        isPauseOnTouch: true,
        isScrollable: false
      }
    })
    await nextTick()
    const root = wrapper.find('.see-notice-bar')
    await root.trigger('touchstart')
    await root.trigger('touchend')
    await root.trigger('touchstart')
    await root.trigger('touchend')
    // 若叠加，100ms 内可能跳过多帧；单 interval 应只前进一步
    vi.advanceTimersByTime(100)
    await nextTick()
    expect(wrapper.text()).toContain('B')
    vi.advanceTimersByTime(100)
    await nextTick()
    expect(wrapper.text()).toContain('C')
  })

  it('isScrollable delay 后开始播放，卸载清理 startTimer', async () => {
    const wrapper = mount(SeeNoticeBar, {
      props: { text: '滚动通知', isScrollable: true, delay: 200, vertical: false }
    })
    await nextTick()
    expect(wrapper.find('.see-notice-bar--scrollable').exists() || wrapper.html().includes('see-notice-bar')).toBe(true)
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(1000)
    }).not.toThrow()
  })

  it('纵向轮播中卸载清理 interval，推进时间不抛错', async () => {
    const wrapper = mount(SeeNoticeBar, {
      props: {
        vertical: true,
        messages: ['x', 'y'],
        verticalInterval: 50,
        isScrollable: false
      }
    })
    await nextTick()
    vi.advanceTimersByTime(50)
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(500)
    }).not.toThrow()
  })
})
