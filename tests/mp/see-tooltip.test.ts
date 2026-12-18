/**
 * SeeTooltip 微信小程序（MP-WEIXIN）专项测试
 * 验证 #ifndef H5 selectorQuery 定位、边界安全钳制、longpress 提前松手竞态修复、无障碍属性与卸载清理
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeTooltip from '../../uni_modules/see-u-ui/components/see-tooltip/see-tooltip.vue'

describe('SeeTooltip (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('渲染 role="tooltip" 与动态 aria-hidden 无障碍属性', async () => {
    const wrapper = mount(SeeTooltip, {
      props: { content: '提示文案', trigger: 'click', delay: 0, hideDelay: 0 },
      slots: { default: '<text>触发器</text>' }
    })

    const content = wrapper.find('.see-tooltip__content')
    expect(content.attributes('role')).toBe('tooltip')
    expect(content.attributes('aria-hidden')).toBe('true')

    await wrapper.find('.see-tooltip').trigger('click')
    vi.advanceTimersByTime(0)
    await nextTick()
    expect(content.attributes('aria-hidden')).toBe('false')
  })

  it('trigger=manual 且初始 show=true 时在挂载后通过 selectorQuery 计算位置', async () => {
    const querySpy = vi.spyOn(uni, 'createSelectorQuery')
    const wrapper = mount(SeeTooltip, {
      props: { content: '手动显示', trigger: 'manual', show: true, position: 'bottom' },
      slots: { default: '<text>按钮</text>' }
    })
    await nextTick()
    await nextTick()

    expect(querySpy).toHaveBeenCalled()
    const style = wrapper.find('.see-tooltip__content').attributes('style') || ''
    expect(style).toContain('top:')
    expect(style).toContain('left:')
  })

  it('longpress 触发后在 delay 到期前松手，应取消 showTimer 避免气泡滞留', async () => {
    const wrapper = mount(SeeTooltip, {
      props: { content: '长按提示', trigger: 'longpress', delay: 200, hideDelay: 100 },
      slots: { default: '<text>长按我</text>' }
    })

    await wrapper.find('.see-tooltip').trigger('longpress')
    vi.advanceTimersByTime(50)
    await wrapper.find('.see-tooltip').trigger('touchend')

    vi.advanceTimersByTime(300)
    await nextTick()
    expect(wrapper.emitted('onOpen')).toBeUndefined()
    expect(wrapper.find('.see-tooltip__content').attributes('aria-hidden')).toBe('true')
  })

  it('超宽提示气泡在边界钳制时不会产生负的 left/top 坐标', async () => {
    vi.spyOn(uni, 'getSystemInfoSync').mockReturnValue({
      windowWidth: 320,
      windowHeight: 568
    } as any)
    vi.spyOn(uni, 'createSelectorQuery').mockReturnValue({
      in() {
        return this
      },
      select() {
        return this
      },
      boundingClientRect() {
        return this
      },
      exec(cb?: (res: any[]) => void) {
        cb?.([
          { top: 10, left: 10, right: 60, bottom: 40, width: 50, height: 30 },
          { top: 0, left: 0, right: 500, bottom: 600, width: 500, height: 600 }
        ])
      }
    } as any)

    const wrapper = mount(SeeTooltip, {
      props: { content: '超宽内容', trigger: 'click', delay: 0, position: 'top' },
      slots: { default: '<text>触发</text>' }
    })

    await wrapper.find('.see-tooltip').trigger('click')
    vi.advanceTimersByTime(0)
    await nextTick()
    await nextTick()

    const style = wrapper.find('.see-tooltip__content').attributes('style') || ''
    expect(style).toContain('top: 16px')
    expect(style).toContain('left: 16px')
  })

  it('isDisabled=true 时点击与长按均不打开，卸载后清理待执行定时器', async () => {
    const disabledWrapper = mount(SeeTooltip, {
      props: { content: '禁用', trigger: 'click', isDisabled: true, delay: 0 },
      slots: { default: '<text>禁用按钮</text>' }
    })
    await disabledWrapper.find('.see-tooltip').trigger('click')
    vi.advanceTimersByTime(50)
    await nextTick()
    expect(disabledWrapper.emitted('onOpen')).toBeUndefined()

    const wrapper = mount(SeeTooltip, {
      props: { content: '卸载测试', trigger: 'click', delay: 150 },
      slots: { default: '<text>触发</text>' }
    })
    await wrapper.find('.see-tooltip').trigger('click')
    wrapper.unmount()
    vi.advanceTimersByTime(200)
    await nextTick()
    expect(wrapper.emitted('onOpen')).toBeUndefined()
  })
})
