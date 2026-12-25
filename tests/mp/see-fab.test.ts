/**
 * SeeFab 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序分支下拖拽吸边、拖拽后尾随 tap 仅屏蔽一次、空触点、禁用/卸载时取消待执行拖拽帧
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeFab from '../../uni_modules/see-u-ui/components/see-fab/see-fab.vue'

const frame = async () => {
  await new Promise((r) => setTimeout(r, 40))
  await nextTick()
}

describe('SeeFab (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', {
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 })
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const drag = async (w: ReturnType<typeof mount>, from = [300, 500], to = [40, 480]) => {
    await w.trigger('touchstart', { touches: [{ clientX: from[0], clientY: from[1] }] })
    await w.trigger('touchmove', { touches: [{ clientX: to[0], clientY: to[1] }] })
    await frame()
    await w.trigger('touchend', { changedTouches: [{ clientX: to[0], clientY: to[1] }] })
    await nextTick()
  }

  it('拖拽后吸边到最近一侧并触发 onDragEnd', async () => {
    const w = mount(SeeFab, { props: { isDraggable: true, isMagnet: true, magnetGap: 16 } })
    await drag(w)
    const end = w.emitted('onDragEnd')?.[0]?.[0] as { left: number }
    expect(end).toBeTruthy()
    expect(end.left).toBe(16)
    w.unmount()
  })

  it('拖拽后仅屏蔽一次尾随 tap，之后的点击正常触发', async () => {
    const w = mount(SeeFab, { props: { isDraggable: true } })
    await drag(w, [200, 400], [150, 380])
    await w.trigger('tap')
    expect(w.emitted('onClick')).toBeUndefined()
    await w.trigger('tap')
    expect(w.emitted('onClick')).toHaveLength(1)
    w.unmount()
  })

  it('空触点不会开始拖拽或移动位置', async () => {
    const w = mount(SeeFab, { props: { isDraggable: true, isMagnet: false } })
    await w.trigger('touchstart', { touches: [] })
    await w.trigger('touchmove', { touches: [] })
    await frame()
    await w.trigger('touchend', { changedTouches: [] })
    expect(w.emitted('onDragEnd')).toBeUndefined()
    expect(w.find('.see-fab').attributes('style') || '').toContain('right: 20px')
    w.unmount()
  })

  it('拖拽途中禁用会取消待执行的拖拽帧', async () => {
    const w = mount(SeeFab, { props: { isDraggable: true, isMagnet: false } })
    await w.trigger('touchstart', { touches: [{ clientX: 300, clientY: 500 }] })
    await w.trigger('touchmove', { touches: [{ clientX: 200, clientY: 450 }] })
    const clear = vi.spyOn(globalThis, 'cancelAnimationFrame')
    await w.setProps({ isDisabled: true })
    expect(clear).toHaveBeenCalled()
    clear.mockRestore()
    await frame()
    expect(w.find('.see-fab').attributes('style') || '').not.toMatch(/left:\s*\d/)
    await w.trigger('touchend')
    expect(w.emitted('onDragEnd')).toBeUndefined()
    w.unmount()
  })

  it('卸载时取消待执行的拖拽帧', async () => {
    const w = mount(SeeFab, { props: { isDraggable: true, isMagnet: false } })
    await w.trigger('touchstart', { touches: [{ clientX: 300, clientY: 500 }] })
    await w.trigger('touchmove', { touches: [{ clientX: 200, clientY: 450 }] })
    const clear = vi.spyOn(globalThis, 'cancelAnimationFrame')
    w.unmount()
    expect(clear).toHaveBeenCalled()
    clear.mockRestore()
    await frame()
  })

  it('禁用时不可聚焦且点击不触发', async () => {
    const w = mount(SeeFab, { props: { isDisabled: true } })
    expect(w.find('.see-fab').attributes('tabindex')).toBe('-1')
    await w.trigger('tap')
    expect(w.emitted('onClick')).toBeUndefined()
    w.unmount()
  })
})
