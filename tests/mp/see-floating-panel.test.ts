/**
 * SeeFloatingPanel 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序非 H5 分支下的锚点初始化、头部/内容拖拽吸附、空触摸防护与卸载/snapTo 竞态
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeFloatingPanel from '../../uni_modules/see-u-ui/components/see-floating-panel/see-floating-panel.vue'
import type { SeeFloatingPanelExpose } from '../../uni_modules/see-u-ui/components/see-floating-panel/type'

const flushFrame = async () => {
  await new Promise<void>((resolve) => raf(() => resolve()))
  await nextTick()
}

describe('SeeFloatingPanel (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', {
      getSystemInfoSync: () => ({ windowHeight: 800, screenHeight: 800 })
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('通过 uni.getSystemInfoSync 计算默认锚点并初始化高度', async () => {
    const wrapper = mount(SeeFloatingPanel)
    await nextTick()
    const root = wrapper.find('.see-floating-panel')
    expect(root.attributes('style')).toContain('height: 100px')
    expect(root.attributes('aria-valuemax')).toBe('480')
    wrapper.unmount()
  })

  it('头部拖拽吸附最近锚点，isContentDraggable=false 时内容区不可拖', async () => {
    const wrapper = mount(SeeFloatingPanel, {
      props: { anchors: [100, 300, 500], height: 100, isContentDraggable: false }
    })
    await nextTick()
    const content = wrapper.find('.see-floating-panel__content')
    await content.trigger('touchstart', { touches: [{ clientY: 500 }] })
    await content.trigger('touchmove', { touches: [{ clientY: 200 }] })
    await content.trigger('touchend', { changedTouches: [{ clientY: 200 }] })
    expect(wrapper.emitted('onHeightChange')).toBeUndefined()

    const header = wrapper.find('.see-floating-panel__header')
    await header.trigger('touchstart', { touches: [{ clientY: 500 }] })
    await header.trigger('touchmove', { touches: [{ clientY: 320 }] })
    await header.trigger('touchend', { changedTouches: [{ clientY: 320 }] })
    // 100 + 180 = 280 -> 最近锚点 300
    expect(wrapper.emitted('onHeightChange')?.at(-1)).toEqual([{ height: 300 }])
    wrapper.unmount()
  })

  it('缺少触点的空 touch 事件不会导致高度跳变', async () => {
    const wrapper = mount(SeeFloatingPanel, {
      props: { anchors: [100, 400], height: 100 }
    })
    await nextTick()
    const header = wrapper.find('.see-floating-panel__header')
    await header.trigger('touchstart', { touches: [{ clientY: 500 }] })
    await header.trigger('touchmove', { touches: [], changedTouches: [] })
    await flushFrame()
    await header.trigger('touchend', { touches: [], changedTouches: [] })
    expect(wrapper.emitted('onHeightChange')?.at(-1)).toEqual([{ height: 100 }])
    wrapper.unmount()
  })

  it('拖拽途中卸载不会再触发 update:height，snapTo 可取消待执行 rAF', async () => {
    const onUpdateHeight = vi.fn()
    const wrapper = mount(SeeFloatingPanel, {
      props: { anchors: [100, 300], height: 100, 'onUpdate:height': onUpdateHeight } as never
    })
    await nextTick()
    const header = wrapper.find('.see-floating-panel__header')
    await header.trigger('touchstart', { touches: [{ clientY: 500 }] })
    await header.trigger('touchmove', { touches: [{ clientY: 350 }] })
    ;(wrapper.vm as unknown as SeeFloatingPanelExpose).snapTo(300)
    await flushFrame()
    expect(wrapper.find('.see-floating-panel').attributes('style')).toContain('height: 300px')

    await header.trigger('touchstart', { touches: [{ clientY: 300 }] })
    await header.trigger('touchmove', { touches: [{ clientY: 450 }] })
    const before = onUpdateHeight.mock.calls.length
    wrapper.unmount()
    await flushFrame()
    expect(onUpdateHeight.mock.calls.length).toBe(before)
  })
})
