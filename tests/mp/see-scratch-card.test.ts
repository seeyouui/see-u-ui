/**
 * SeeScratchCard 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序分支的触摸刮开、touchcancel 结束刮擦、空触点保护、canvas 相对坐标、
 * autoReveal=false 时 onComplete 只触发一次、阈值边界、禁用状态与卸载后的异步回调
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeScratchCard from '../../uni_modules/see-u-ui/components/see-scratch-card/see-scratch-card.vue'

describe('SeeScratchCard (MP-WEIXIN)', () => {
  let ctx: any
  let rectCb: ((res: any) => void) | null = null

  const flushMount = async () => {
    await nextTick()
    await Promise.resolve()
    await nextTick()
  }

  const touch = (x: number, y: number) => ({ touches: [{ x, y }], changedTouches: [{ x, y }] })

  beforeEach(() => {
    rectCb = null
    ctx = {
      setFillStyle: vi.fn(),
      setStrokeStyle: vi.fn(),
      setLineWidth: vi.fn(),
      createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      arc: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn(),
      drawImage: vi.fn(),
      clearRect: vi.fn(),
      draw: vi.fn()
    }
    const q: any = {
      in: () => q,
      select: () => q,
      boundingClientRect: (cb: (res: any) => void) => {
        rectCb = cb
        return q
      },
      exec: () => {
        rectCb?.({ top: 0, left: 0, width: 300, height: 150 })
      }
    }
    vi.stubGlobal('uni', {
      createCanvasContext: vi.fn(() => ctx),
      createSelectorQuery: vi.fn(() => q),
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 })
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  // 笔刷半径为 20px，颗粒纹理的小圆点半径远小于此，用半径区分刮开笔迹
  const arcs = () => (ctx.arc.mock.calls as number[][]).filter((c) => c[2] > 10)

  it('挂载时创建小程序画布上下文并绘制覆盖层', async () => {
    const w = mount(SeeScratchCard, { props: { canvasId: 'sc-1' } })
    await flushMount()
    expect(uni.createCanvasContext).toHaveBeenCalled()
    expect(ctx.fillRect).toHaveBeenCalled()
    w.unmount()
  })

  it('触摸刮开时使用 canvas 相对坐标并触发 onStart', async () => {
    const w = mount(SeeScratchCard)
    await flushMount()
    const canvas = w.find('canvas')
    await canvas.trigger('touchstart', touch(40, 30))
    expect(w.emitted('onStart')).toHaveLength(1)
    expect(arcs().length).toBeGreaterThan(0)
    const [x, y] = arcs()[0]
    expect(x).toBeCloseTo(40)
    expect(y).toBeCloseTo(30)
    w.unmount()
  })

  it('touchcancel 结束刮擦，之后未按下的 touchmove 不再刮开', async () => {
    const w = mount(SeeScratchCard)
    await flushMount()
    const canvas = w.find('canvas')
    await canvas.trigger('touchstart', touch(10, 10))
    await canvas.trigger('touchcancel', { touches: [], changedTouches: [{ x: 10, y: 10 }] })
    const before = arcs().length
    await canvas.trigger('touchmove', { touches: [{ x: 80, y: 80 }], changedTouches: [] })
    expect(arcs().length).toBe(before)
    w.unmount()
  })

  it('没有触点的 touchstart 不会开始刮擦或触发 onStart', async () => {
    const w = mount(SeeScratchCard)
    await flushMount()
    const canvas = w.find('canvas')
    await canvas.trigger('touchstart', { touches: [], changedTouches: [] })
    expect(w.emitted('onStart')).toBeFalsy()
    expect(arcs().length).toBe(0)
    w.unmount()
  })

  it('touches 为空时使用 changedTouches 的坐标', async () => {
    const w = mount(SeeScratchCard)
    await flushMount()
    const canvas = w.find('canvas')
    await canvas.trigger('touchstart', { touches: [], changedTouches: [{ x: 25, y: 35 }] })
    expect(arcs().length).toBe(1)
    expect(arcs()[0][0]).toBeCloseTo(25)
    expect(arcs()[0][1]).toBeCloseTo(35)
    w.unmount()
  })

  it('autoReveal=false 时达到阈值只触发一次 onComplete', async () => {
    const w = mount(SeeScratchCard, { props: { autoReveal: false, threshold: 10 } })
    await flushMount()
    const canvas = w.find('canvas')
    for (let i = 0; i < 4; i++) {
      await canvas.trigger('touchstart', touch(10 + i, 10))
      await canvas.trigger('touchmove', { touches: [{ x: 20 + i, y: 20 }], changedTouches: [] })
      await canvas.trigger('touchend', { touches: [], changedTouches: [{ x: 20 + i, y: 20 }] })
    }
    expect(w.emitted('onComplete')?.length).toBe(1)
    expect(w.find('.see-scratch-card--revealed').exists()).toBe(false)
    const vm = w.vm as unknown as { reset: () => void }
    vm.reset()
    await canvas.trigger('touchstart', touch(5, 5))
    await canvas.trigger('touchend', { touches: [], changedTouches: [{ x: 5, y: 5 }] })
    await canvas.trigger('touchstart', touch(6, 6))
    await canvas.trigger('touchend', { touches: [], changedTouches: [{ x: 6, y: 6 }] })
    expect(w.emitted('onComplete')?.length).toBe(2)
    w.unmount()
  })

  it('threshold 为非法值时回退默认 60，不会提前揭晓', async () => {
    const w = mount(SeeScratchCard, { props: { threshold: Number.NaN } })
    await flushMount()
    const canvas = w.find('canvas')
    await canvas.trigger('touchstart', touch(10, 10))
    await canvas.trigger('touchend', { touches: [], changedTouches: [{ x: 10, y: 10 }] })
    expect(w.emitted('onComplete')).toBeFalsy()
    expect(w.find('.see-scratch-card--revealed').exists()).toBe(false)
    w.unmount()
  })

  it('isDisabled 时触摸不刮开', async () => {
    const w = mount(SeeScratchCard, { props: { isDisabled: true } })
    await flushMount()
    await w.find('canvas').trigger('touchstart', touch(10, 10))
    expect(w.emitted('onStart')).toBeFalsy()
    expect(arcs().length).toBe(0)
    w.unmount()
  })

  it('刮擦中被禁用后结束时会复位按下状态', async () => {
    const w = mount(SeeScratchCard)
    await flushMount()
    const canvas = w.find('canvas')
    await canvas.trigger('touchstart', touch(10, 10))
    await w.setProps({ isDisabled: true })
    await canvas.trigger('touchend', { touches: [], changedTouches: [{ x: 10, y: 10 }] })
    await w.setProps({ isDisabled: false })
    const before = arcs().length
    await canvas.trigger('touchmove', { touches: [{ x: 60, y: 60 }], changedTouches: [] })
    expect(arcs().length).toBe(before)
    w.unmount()
  })

  it('卸载后返回的节点位置查询不会抛错', async () => {
    const q: any = {
      in: () => q,
      select: () => q,
      boundingClientRect: (cb: (res: any) => void) => {
        rectCb = cb
        return q
      },
      exec: () => {}
    }
    ;(uni.createSelectorQuery as any).mockImplementation(() => q)
    const w = mount(SeeScratchCard)
    await flushMount()
    w.unmount()
    expect(() => rectCb?.({ top: 1, left: 1, width: 300, height: 150 })).not.toThrow()
  })
})
