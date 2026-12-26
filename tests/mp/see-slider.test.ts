/**
 * SeeSlider 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序非 H5 分支下的轨道测量、触点坐标回退、快速点击收尾、测量失败保护与禁用/卸载清理
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeSlider from '../../uni_modules/see-u-ui/components/see-slider/see-slider.vue'

const wait = (ms = 40) => new Promise((r) => setTimeout(r, ms))
const last = (w: ReturnType<typeof mount>) => w.emitted('update:modelValue')?.at(-1)?.[0]

function stubUni(rect: Record<string, number> | Record<string, number>[] | null, calls?: string[]) {
  const q: any = {
    in: (scope: unknown) => {
      calls?.push(scope ? 'in' : 'in-empty')
      return q
    },
    select: (sel: string) => {
      calls?.push(sel)
      return q
    },
    boundingClientRect: (cb: any) => {
      q.cb = cb
      return q
    },
    exec: () => q.cb && q.cb(rect)
  }
  vi.stubGlobal('uni', { createSelectorQuery: () => q, getSystemInfoSync: () => ({ windowWidth: 375 }) })
}

describe('SeeSlider (MP-WEIXIN)', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('通过限定作用域的 selector query 测量轨道并按触点更新值', async () => {
    const calls: string[] = []
    stubUni({ left: 0, top: 0, width: 200, height: 40 }, calls)
    const w = mount(SeeSlider, { props: { modelValue: 10 } })
    await nextTick()
    await wait()
    expect(calls).toContain('.see-slider__track')
    const t = w.find('.see-slider__track')
    await t.trigger('touchstart', { touches: [{ clientX: 150, clientY: 5 }] })
    await wait()
    expect(last(w)).toBe(75)
    await t.trigger('touchmove', { touches: [{ clientX: 50, clientY: 5 }] })
    await wait()
    expect(last(w)).toBe(25)
    await t.trigger('touchend')
    expect(w.emitted('onDragEnd')).toHaveLength(1)
    w.unmount()
  })

  it('测量返回数组时按第一个轨道的位置和宽度更新', async () => {
    stubUni([{ left: 20, top: 0, width: 200, height: 40 }])
    const w = mount(SeeSlider, { props: { modelValue: 10 } })
    await nextTick()
    const track = w.get('.see-slider__track')
    await track.trigger('touchstart', { touches: [{ clientX: 120, clientY: 5 }] })
    await nextTick()
    expect(last(w)).toBe(50)
    await track.trigger('touchend')
    w.unmount()
  })

  it('仅提供 pageX/pageY 的触点也能计算，不会写入空值', async () => {
    stubUni({ left: 0, top: 0, width: 200, height: 40 })
    const w = mount(SeeSlider, { props: { modelValue: 10 } })
    await nextTick()
    await wait()
    const t = w.find('.see-slider__track')
    await t.trigger('touchstart', { touches: [{ pageX: 120, pageY: 5 }] })
    await wait()
    expect(last(w)).toBe(60)
    await t.trigger('touchend')
    w.unmount()
  })

  it('轨道测量返回空时保持原值', async () => {
    stubUni(null)
    const w = mount(SeeSlider, { props: { modelValue: 40 } })
    await nextTick()
    await wait()
    const t = w.find('.see-slider__track')
    await t.trigger('touchstart', { touches: [{ clientX: 150, clientY: 5 }] })
    await wait()
    await t.trigger('touchend')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('onDragStart')).toBeUndefined()
    w.unmount()
  })

  it('测量完成前 touchend（快速点击）后会补发 onDragEnd 并退出拖拽状态', async () => {
    stubUni({ left: 0, top: 0, width: 200, height: 40 })
    const w = mount(SeeSlider, { props: { modelValue: 10 } })
    await nextTick()
    await wait()
    const t = w.find('.see-slider__track')
    const start = t.trigger('touchstart', { touches: [{ clientX: 100, clientY: 5 }] })
    await t.trigger('touchend')
    await start
    await wait()
    expect(last(w)).toBe(50)
    expect(w.emitted('onDragEnd')).toHaveLength(1)
    expect(w.classes()).not.toContain('is-dragging')
    w.unmount()
  })

  it('范围模式下按最近的滑块更新，且不会越过另一个滑块', async () => {
    stubUni({ left: 0, top: 0, width: 200, height: 40 })
    const w = mount(SeeSlider, { props: { modelValue: [20, 60], isRange: true } })
    await nextTick()
    await wait()
    const t = w.find('.see-slider__track')
    await t.trigger('touchstart', { touches: [{ clientX: 180, clientY: 5 }] })
    await wait()
    expect(last(w)).toEqual([20, 90])
    await t.trigger('touchend')
    await w.setProps({ modelValue: [20, 90] })
    await t.trigger('touchstart', { touches: [{ clientX: 10, clientY: 5 }] })
    await wait()
    expect(last(w)).toEqual([5, 90])
    await t.trigger('touchend')
    w.unmount()
  })

  it('禁用时忽略触摸，拖拽途中卸载后待执行帧不再更新', async () => {
    stubUni({ left: 0, top: 0, width: 200, height: 40 })
    const d = mount(SeeSlider, { props: { modelValue: 10, isDisabled: true } })
    await nextTick()
    await wait()
    await d.find('.see-slider__track').trigger('touchstart', { touches: [{ clientX: 150, clientY: 5 }] })
    await wait()
    expect(d.emitted('update:modelValue')).toBeUndefined()
    d.unmount()

    const w = mount(SeeSlider, { props: { modelValue: 10 } })
    await nextTick()
    await wait()
    const t = w.find('.see-slider__track')
    await t.trigger('touchstart', { touches: [{ clientX: 20, clientY: 5 }] })
    await wait()
    await t.trigger('touchmove', { touches: [{ clientX: 180, clientY: 5 }] })
    const updates = w.emitted('update:modelValue') as unknown[]
    const before = updates.length
    expect(before).toBeGreaterThan(0)
    w.unmount()
    await wait(60)
    expect(updates.length).toBe(before)
  })
})
