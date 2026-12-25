/**
 * SeeDrag 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序非 H5 分支下的边界夹紧、轴向限制、松手吸边、拖拽后恢复点击与禁用/卸载清理
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeDrag from '../../uni_modules/see-u-ui/components/see-drag/see-drag.vue'

const flushFrame = async () => {
  await new Promise<void>((resolve) => raf(() => resolve()))
  await nextTick()
}

describe('SeeDrag (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', {
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 })
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('按边界夹紧并按 y 轴限制拖拽', async () => {
    const wrapper = mount(SeeDrag, {
      props: {
        direction: 'y',
        left: 50,
        top: 50,
        width: 40,
        height: 40,
        boundary: { top: 20, left: 10, right: 10, bottom: 20 }
      }
    })
    await wrapper.trigger('touchstart', { touches: [{ clientX: 50, clientY: 50 }] })
    await wrapper.trigger('touchmove', { touches: [{ clientX: 200, clientY: -100 }] })
    await flushFrame()
    expect(wrapper.emitted('onDrag')?.at(-1)?.[0]).toEqual({ x: 50, y: 20 })
    await wrapper.trigger('touchend')
    expect(wrapper.emitted('onDragEnd')?.at(-1)?.[0]).toEqual({ x: 50, y: 20 })
    wrapper.unmount()
  })

  it('isAttract=true 时按最近左右边吸附并遵守 boundary 间距', async () => {
    const wrapper = mount(SeeDrag, {
      props: {
        isAttract: true,
        left: 200,
        top: 100,
        width: 40,
        height: 40,
        boundary: { top: 0, left: 12, right: 15, bottom: 0 }
      }
    })
    await wrapper.trigger('touchstart', { touches: [{ clientX: 200, clientY: 100 }] })
    await wrapper.trigger('touchmove', { touches: [{ clientX: 220, clientY: 100 }] })
    await wrapper.trigger('touchend')
    // 220 + 20 = 240 >= 187.5 -> 吸附右边界 375 - 40 - 15 = 320
    expect(wrapper.emitted('onDragEnd')?.at(-1)?.[0]).toEqual({ x: 320, y: 100 })
    wrapper.unmount()
  })

  it('拖拽后仅屏蔽一次尾随 tap，切换 direction=lock 后仍可点击', async () => {
    const wrapper = mount(SeeDrag, { props: { left: 20, top: 20 } })
    await wrapper.trigger('touchstart', { touches: [{ clientX: 20, clientY: 20 }] })
    await wrapper.trigger('touchmove', { touches: [{ clientX: 60, clientY: 20 }] })
    await wrapper.trigger('touchend')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()

    await wrapper.setProps({ direction: 'lock' })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    wrapper.unmount()
  })

  it('拖拽途中切换为 isDisabled=true 会取消待执行 rAF', async () => {
    const wrapper = mount(SeeDrag, { props: { left: 0, top: 0, width: 40, height: 40 } })
    await wrapper.trigger('touchstart', { touches: [{ clientX: 0, clientY: 0 }] })
    await wrapper.trigger('touchmove', { touches: [{ clientX: 50, clientY: 30 }] })
    await wrapper.setProps({ isDisabled: true })
    await flushFrame()
    expect(wrapper.emitted('onDrag')).toBeUndefined()
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    wrapper.unmount()
  })
})
