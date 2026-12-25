/**
 * SeeColorPicker 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序分支下 selector query 测量、空触点/pageX 触点、touchcancel 收尾、禁用与卸载后的异步回调保护
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

const settle = async () => {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve()
    await nextTick()
  }
}
const frame = async () => {
  await new Promise((r) => setTimeout(r, 40))
  await settle()
}
const last = (w: ReturnType<typeof mount>) => String(w.emitted('update:modelValue')?.at(-1)?.[0] ?? '').toLowerCase()

/** 可手动控制回调时机的 selector query，用于模拟卸载后才返回的测量结果 */
function stubUni(rect: Record<string, number> | null, deferred?: Array<() => void>, calls?: string[]) {
  vi.stubGlobal('uni', {
    createSelectorQuery: () => {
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
        exec: () => {
          if (deferred) deferred.push(() => q.cb && q.cb(rect))
          else q.cb && q.cb(rect)
        }
      }
      return q
    },
    getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 })
  })
}

async function load() {
  return (await import('../../uni_modules/see-u-ui/components/see-color-picker/see-color-picker.vue')).default
}

describe('SeeColorPicker (MP-WEIXIN)', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('通过限定作用域的 selector query 测量面板并按触点更新颜色', async () => {
    const calls: string[] = []
    stubUni({ left: 0, top: 0, width: 200, height: 100 }, undefined, calls)
    const SeeColorPicker = await load()
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    const panel = w.find('.see-color-picker__panel')
    await panel.trigger('touchstart', { touches: [{ clientX: 100, clientY: 50 }] })
    await settle()
    expect(calls).toContain('in')
    expect(calls).toContain('.see-color-picker__panel')
    expect(last(w)).toBe('#804040')
    await panel.trigger('touchmove', { touches: [{ clientX: 200, clientY: 0 }] })
    await frame()
    expect(last(w)).toBe('#ff0000')
    await panel.trigger('touchcancel', { changedTouches: [{ clientX: 200, clientY: 0 }] })
    await settle()
    expect(w.emitted('onFinish')).toHaveLength(1)
    w.unmount()
  })

  it('仅提供 pageX/pageY 的触点也能更新色相', async () => {
    stubUni({ left: 0, top: 0, width: 200, height: 12 })
    const SeeColorPicker = await load()
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    await w.find('.see-color-picker__bar--hue').trigger('touchstart', { touches: [{ pageX: 100, pageY: 4 }] })
    await settle()
    expect(last(w)).toBe('#00ffff')
    w.unmount()
  })

  it('空触点的 touchmove 不会把颜色跳到左上角', async () => {
    stubUni({ left: 0, top: 0, width: 200, height: 100 })
    const SeeColorPicker = await load()
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    const panel = w.find('.see-color-picker__panel')
    await panel.trigger('touchstart', { touches: [{ clientX: 100, clientY: 50 }] })
    await settle()
    const before = last(w)
    expect(before).toBe('#804040')
    await panel.trigger('touchmove', { touches: [], changedTouches: [] })
    await frame()
    expect(last(w)).toBe(before)
    w.unmount()
  })

  it('测量返回空时保持原颜色', async () => {
    stubUni(null)
    const SeeColorPicker = await load()
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    await w.find('.see-color-picker__panel').trigger('touchstart', { touches: [{ clientX: 100, clientY: 50 }] })
    await settle()
    expect(w.emitted('update:modelValue')).toBeUndefined()
    w.unmount()
  })

  it('禁用时忽略触摸', async () => {
    stubUni({ left: 0, top: 0, width: 200, height: 100 })
    const SeeColorPicker = await load()
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000', isDisabled: true } })
    await w.find('.see-color-picker__panel').trigger('touchstart', { touches: [{ clientX: 100, clientY: 50 }] })
    await settle()
    expect(w.emitted('update:modelValue')).toBeUndefined()
    w.unmount()
  })

  it('卸载时取消尚未执行的移动帧', async () => {
    stubUni({ left: 0, top: 0, width: 200, height: 100 })
    const SeeColorPicker = await load()
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    const panel = w.find('.see-color-picker__panel')
    await panel.trigger('touchstart', { touches: [{ clientX: 100, clientY: 50 }] })
    await settle()
    expect(last(w)).toBe('#804040')
    await panel.trigger('touchmove', { touches: [{ clientX: 10, clientY: 90 }] })
    const clear = vi.spyOn(globalThis, 'cancelAnimationFrame')
    w.unmount()
    expect(clear).toHaveBeenCalled()
    clear.mockRestore()
    await frame()
  })

  it('外部回写黑色时保留色相', async () => {
    stubUni({ left: 0, top: 0, width: 200, height: 100 })
    const SeeColorPicker = await load()
    const w = mount(SeeColorPicker, { props: { modelValue: '#0000ff' } })
    const thumb = () => w.find('.see-color-picker__bar--hue .see-color-picker__thumb').attributes('style') || ''
    expect(thumb()).toContain('66.66')
    await w.setProps({ modelValue: '#000000' })
    await settle()
    expect(thumb()).toContain('66.66')
    w.unmount()
  })
})
