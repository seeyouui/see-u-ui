/**
 * SeeFloatingBubble 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序非 H5 分支下的初始定位、边界夹紧、x/y 吸边、拖拽后恢复点击与卸载 rAF 清理
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeFloatingBubble from '../../uni_modules/see-u-ui/components/see-floating-bubble/see-floating-bubble.vue'

const flushFrame = async () => {
  await new Promise<void>((resolve) => raf(() => resolve()))
  await nextTick()
}

describe('SeeFloatingBubble (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', {
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 })
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('通过 uni.getSystemInfoSync 计算初始位置并支持 x 轴吸边', async () => {
    const wrapper = mount(SeeFloatingBubble, {
      props: { left: 100, top: 200, size: 96, gap: 20, magnetic: 'x' }
    })
    expect(wrapper.attributes('role')).toBe('button')
    expect(wrapper.attributes('aria-disabled')).toBe('false')

    await wrapper.trigger('touchstart', { touches: [{ clientX: 100, clientY: 200 }] })
    await wrapper.trigger('touchmove', { touches: [{ clientX: 120, clientY: 210 }] })
    await wrapper.trigger('touchend', { changedTouches: [{ clientX: 120, clientY: 210 }] })
    await nextTick()
    // 120 + 24 = 144 < 187.5 -> 吸附左边界 gap=20
    expect(wrapper.emitted('onOffsetChange')?.at(-1)?.[0]).toEqual({ x: 20, y: 210 })
    wrapper.unmount()
  })

  it('拖拽超界时按 gap 夹紧，axis=y 锁定水平位移', async () => {
    const wrapper = mount(SeeFloatingBubble, {
      props: { left: 100, top: 100, size: 100, gap: { x: 16, y: 24 }, axis: 'y', magnetic: false }
    })
    await wrapper.trigger('touchstart', { touches: [{ clientX: 100, clientY: 100 }] })
    await wrapper.trigger('touchmove', { touches: [{ clientX: 300, clientY: -200 }] })
    await flushFrame()
    await wrapper.trigger('touchend')
    const end = wrapper.emitted('onOffsetChange')?.at(-1)?.[0] as { x: number; y: number }
    expect(end.x).toBe(100)
    expect(end.y).toBe(24)
    wrapper.unmount()
  })

  it('拖拽后仅屏蔽一次尾随 tap，切换 axis=lock 后仍可点击', async () => {
    const wrapper = mount(SeeFloatingBubble, { props: { left: 100, top: 100 } })
    await wrapper.trigger('touchstart', { touches: [{ clientX: 100, clientY: 100 }] })
    await wrapper.trigger('touchmove', { touches: [{ clientX: 150, clientY: 120 }] })
    await wrapper.trigger('touchend')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()

    await wrapper.setProps({ axis: 'lock' })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    wrapper.unmount()
  })

  it('拖拽途中卸载不会再触发 update:offset', async () => {
    const onUpdateOffset = vi.fn()
    const wrapper = mount(SeeFloatingBubble, {
      props: { left: 40, top: 80, magnetic: false, 'onUpdate:offset': onUpdateOffset } as never
    })
    await wrapper.trigger('touchstart', { touches: [{ clientX: 40, clientY: 80 }] })
    await wrapper.trigger('touchmove', { touches: [{ clientX: 90, clientY: 110 }] })
    const before = onUpdateOffset.mock.calls.length
    wrapper.unmount()
    await flushFrame()
    expect(onUpdateOffset.mock.calls.length).toBe(before)
  })
})
