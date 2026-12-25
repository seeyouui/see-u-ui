/**
 * SeeSignature 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序分支通过模板触摸事件绘制、空触点保护、touchcancel 结束绘制、
 * 禁用状态、clear 以及 canvasToTempFilePath 导出
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeSignature from '../../uni_modules/see-u-ui/components/see-signature/see-signature.vue'

type Exposed = {
  clear: () => void
  isEmpty: () => boolean
  toDataURL: () => Promise<string>
  toTempFilePath: () => Promise<string>
}

describe('SeeSignature (MP-WEIXIN)', () => {
  let ctx: any

  const flushMount = async () => {
    await nextTick()
    await Promise.resolve()
    await nextTick()
  }

  const touch = (x: number, y: number) => ({ touches: [{ x, y }], changedTouches: [{ x, y }] })

  beforeEach(() => {
    ctx = {
      setFillStyle: vi.fn(),
      setStrokeStyle: vi.fn(),
      setLineWidth: vi.fn(),
      setLineCap: vi.fn(),
      setLineJoin: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fillRect: vi.fn(),
      clearRect: vi.fn(),
      draw: vi.fn()
    }
    vi.stubGlobal('uni', {
      createCanvasContext: vi.fn(() => ctx),
      canvasToTempFilePath: vi.fn(({ success }: any) => success?.({ tempFilePath: 'wxfile://sig.png' })),
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 })
    })
  })

  it('挂载时创建小程序画布上下文并填充背景', async () => {
    const w = mount(SeeSignature)
    await flushMount()
    expect((globalThis as any).uni.createCanvasContext).toHaveBeenCalled()
    expect(ctx.fillRect).toHaveBeenCalled()
    w.unmount()
  })

  it('触摸绘制后写入笔迹并上报内容变化', async () => {
    const w = mount(SeeSignature)
    await flushMount()
    const canvas = w.find('canvas')
    await canvas.trigger('touchstart', touch(10, 10))
    await canvas.trigger('touchmove', touch(30, 40))
    await canvas.trigger('touchend', { touches: [], changedTouches: [{ x: 30, y: 40 }] })
    expect(ctx.moveTo).toHaveBeenCalledWith(10, 10)
    expect(ctx.lineTo).toHaveBeenCalledWith(30, 40)
    expect(ctx.draw).toHaveBeenCalledWith(true)
    expect((w.vm as unknown as Exposed).isEmpty()).toBe(false)
    expect(w.emitted('onStart')).toHaveLength(1)
    expect(w.emitted('onEnd')).toHaveLength(1)
    expect(w.emitted('onChange')?.[0]).toEqual([true])
    w.unmount()
  })

  it('默认笔触颜色中的 CSS 变量会退回兜底色', async () => {
    const w = mount(SeeSignature)
    await flushMount()
    const canvas = w.find('canvas')
    await canvas.trigger('touchstart', touch(10, 10))
    await canvas.trigger('touchmove', touch(30, 40))
    expect(ctx.setStrokeStyle).toHaveBeenCalledWith('#323233')
    w.unmount()
  })

  it('touchmove 没有触点时忽略，不会画到左上角', async () => {
    const w = mount(SeeSignature)
    await flushMount()
    const canvas = w.find('canvas')
    await canvas.trigger('touchstart', touch(10, 10))
    await canvas.trigger('touchmove', { touches: [], changedTouches: [] })
    expect(ctx.lineTo).not.toHaveBeenCalledWith(0, 0)
    expect((w.vm as unknown as Exposed).isEmpty()).toBe(true)
    w.unmount()
  })

  it('touchstart 没有触点时不开始绘制', async () => {
    const w = mount(SeeSignature)
    await flushMount()
    await w.find('canvas').trigger('touchstart', { touches: [], changedTouches: [] })
    expect(w.emitted('onStart')).toBeUndefined()
    w.unmount()
  })

  it('touchcancel 结束当前笔画', async () => {
    const w = mount(SeeSignature)
    await flushMount()
    const canvas = w.find('canvas')
    await canvas.trigger('touchstart', touch(10, 10))
    await canvas.trigger('touchmove', touch(20, 20))
    await canvas.trigger('touchcancel', { touches: [], changedTouches: [] })
    expect(w.emitted('onEnd')).toHaveLength(1)
    ctx.lineTo.mockClear()
    await canvas.trigger('touchmove', touch(50, 50))
    expect(ctx.lineTo).not.toHaveBeenCalled()
    w.unmount()
  })

  it('禁用时不响应触摸并标记 aria-disabled', async () => {
    const w = mount(SeeSignature, { props: { isDisabled: true } })
    await flushMount()
    expect(w.find('.see-signature').attributes('aria-disabled')).toBe('true')
    const canvas = w.find('canvas')
    await canvas.trigger('touchstart', touch(10, 10))
    await canvas.trigger('touchmove', touch(30, 40))
    expect((w.vm as unknown as Exposed).isEmpty()).toBe(true)
    expect(w.emitted('onStart')).toBeUndefined()
    w.unmount()
  })

  it('clear 清空画布并重置内容状态', async () => {
    const w = mount(SeeSignature)
    await flushMount()
    const canvas = w.find('canvas')
    await canvas.trigger('touchstart', touch(10, 10))
    await canvas.trigger('touchmove', touch(30, 40))
    const exposed = w.vm as unknown as Exposed
    expect(exposed.isEmpty()).toBe(false)
    exposed.clear()
    expect(exposed.isEmpty()).toBe(true)
    expect(ctx.clearRect).toHaveBeenCalled()
    expect(w.emitted('onClear')).toHaveLength(1)
    expect(w.emitted('onChange')?.at(-1)).toEqual([false])
    w.unmount()
  })

  it('toDataURL 在小程序端返回 canvasToTempFilePath 的临时路径', async () => {
    const w = mount(SeeSignature, { props: { exportType: 'jpg' } })
    await flushMount()
    const exposed = w.vm as unknown as Exposed
    await expect(exposed.toDataURL()).resolves.toBe('wxfile://sig.png')
    const call = (globalThis as any).uni.canvasToTempFilePath.mock.calls[0][0]
    expect(call.fileType).toBe('jpg')
    w.unmount()
  })
})
