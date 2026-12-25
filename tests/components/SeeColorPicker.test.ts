import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeColorPicker from '../../uni_modules/see-u-ui/components/see-color-picker/see-color-picker.vue'
import { hsvFromHex, hexFromHsv, parseHex, rgbToHsv } from '../../uni_modules/see-u-ui/components/see-color-picker/color'

const settle = async () => {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve()
    await nextTick()
  }
}
const frame = async () => {
  await new Promise((r) => setTimeout(r, 30))
  await settle()
}
const last = (w: ReturnType<typeof mount>) => String(w.emitted('update:modelValue')?.at(-1)?.[0] ?? '').toLowerCase()

const mockRects = (width = 200, height = 100) => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    () => ({ left: 0, top: 0, width, height, right: width, bottom: height, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect
  )
}

const mouse = (type: string, x: number, y: number) => new MouseEvent(type, { bubbles: true, clientX: x, clientY: y })

describe('color utils', () => {
  it('parses hex and round-trips hsv', () => {
    const rgb = parseHex('#3c9cff')
    expect(rgb).toBeTruthy()
    const hsv = rgbToHsv(rgb!.r, rgb!.g, rgb!.b)
    const hex = hexFromHsv(hsv)
    expect(hex.toLowerCase()).toBe('#3c9cff')
  })

  it('supports alpha hex', () => {
    const hsv = hsvFromHex('#11223380')
    expect(hsv.a).toBeCloseTo(0.5, 1)
    expect(hexFromHsv(hsv, true).toLowerCase()).toMatch(/^#112233/)
  })

  it('keeps fallback hue and saturation for achromatic colors', () => {
    const prev = { h: 120, s: 80, v: 50, a: 1 }
    expect(hsvFromHex('#000000', prev)).toMatchObject({ h: 120, s: 80, v: 0 })
    const gray = hsvFromHex('#808080', prev)
    expect(gray.h).toBe(120)
    expect(gray.s).toBe(0)
    expect(hsvFromHex('#ffffff', prev).h).toBe(120)
    // 有彩色仍按自身色相解析
    expect(hsvFromHex('#0000ff', prev).h).toBeCloseTo(240, 5)
  })
})

describe('SeeColorPicker', () => {
  beforeEach(() => {
    mockRects()
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders group role and preview hex', () => {
    const wrapper = mount(SeeColorPicker, { props: { modelValue: '#ee0a24' } })
    expect(wrapper.attributes('role')).toBe('group')
    expect(wrapper.text().toUpperCase()).toContain('EE0A24')
  })

  it('shows alpha bar when enabled', () => {
    const wrapper = mount(SeeColorPicker, { props: { isShowAlpha: true } })
    expect(wrapper.find('.see-color-picker__bar--alpha').exists()).toBe(true)
  })

  it('picks swatch and emits', async () => {
    const wrapper = mount(SeeColorPicker, {
      props: { modelValue: '#000000', swatches: ['#07c160'] }
    })
    await wrapper.find('.see-color-picker__swatch-item').trigger('tap')
    expect(String(wrapper.emitted('update:modelValue')?.[0]?.[0] || '').toLowerCase()).toBe('#07c160')
    expect(wrapper.emitted('onFinish')).toBeTruthy()
  })

  it('respects disabled', () => {
    const wrapper = mount(SeeColorPicker, { props: { isDisabled: true } })
    expect(wrapper.classes()).toContain('see-color-picker--disabled')
  })

  it('updates saturation/value from panel touch and finishes on touchend', async () => {
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    const panel = w.find('.see-color-picker__panel')
    await panel.trigger('touchstart', { touches: [{ clientX: 100, clientY: 50 }] })
    await settle()
    expect(last(w)).toBe('#804040')
    await panel.trigger('touchend', { changedTouches: [{ clientX: 100, clientY: 50 }] })
    await settle()
    expect(w.emitted('onFinish')).toHaveLength(1)
    w.unmount()
  })

  it('ignores touch moves with empty touch lists instead of jumping to the origin', async () => {
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    const panel = w.find('.see-color-picker__panel')
    await panel.trigger('touchstart', { touches: [{ clientX: 100, clientY: 50 }] })
    await settle()
    const before = last(w)
    await panel.trigger('touchmove', { touches: [], changedTouches: [] })
    await frame()
    expect(last(w)).toBe(before)
    await panel.trigger('touchend', { changedTouches: [] })
    await settle()
    expect(last(w)).toBe(before)
    w.unmount()
  })

  it('does not start a drag from an empty touchstart', async () => {
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    const panel = w.find('.see-color-picker__panel')
    await panel.trigger('touchstart', { touches: [], changedTouches: [] })
    await settle()
    expect(w.emitted('update:modelValue')).toBeUndefined()
    w.unmount()
  })

  it('reads pageX/pageY touch coordinates', async () => {
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    const hue = w.find('.see-color-picker__bar--hue')
    await hue.trigger('touchstart', { touches: [{ pageX: 100, pageY: 5 }] })
    await settle()
    expect(last(w)).toBe('#00ffff')
    w.unmount()
  })

  it('skips panel updates when the panel has no height', async () => {
    mockRects(200, 0)
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    await w.find('.see-color-picker__panel').trigger('touchstart', { touches: [{ clientX: 100, clientY: 50 }] })
    await settle()
    expect(w.emitted('update:modelValue')).toBeUndefined()
    w.unmount()
  })

  it('keeps the hue thumb when the bound value becomes black', async () => {
    const w = mount(SeeColorPicker, { props: { modelValue: '#00ff00' } })
    const thumb = () => w.find('.see-color-picker__bar--hue .see-color-picker__thumb').attributes('style') || ''
    expect(thumb()).toContain('33.33')
    await w.setProps({ modelValue: '#000000' })
    await settle()
    expect(thumb()).toContain('33.33')
    w.unmount()
  })

  it('removes window mouse listeners on unmount during a mouse drag', async () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    w.find('.see-color-picker__panel').element.dispatchEvent(mouse('mousedown', 100, 50))
    await settle()
    w.unmount()
    const types = remove.mock.calls.map((c) => c[0])
    expect(types).toContain('mousemove')
    expect(types).toContain('mouseup')
    // 卸载后 window 上的移动不再触发更新
    const count = w.emitted('update:modelValue')?.length ?? 0
    window.dispatchEvent(mouse('mousemove', 20, 20))
    await frame()
    expect(w.emitted('update:modelValue')?.length ?? 0).toBe(count)
  })

  it('removes window mouse listeners and stops updates when disabled mid-drag', async () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    w.find('.see-color-picker__bar--hue').element.dispatchEvent(mouse('mousedown', 10, 5))
    await settle()
    await w.setProps({ isDisabled: true })
    expect(remove.mock.calls.map((c) => c[0])).toContain('mousemove')
    const count = w.emitted('update:modelValue')?.length ?? 0
    window.dispatchEvent(mouse('mousemove', 150, 5))
    window.dispatchEvent(mouse('mouseup', 150, 5))
    await frame()
    expect(w.emitted('update:modelValue')?.length ?? 0).toBe(count)
    w.unmount()
  })

  it('drags with the mouse and finishes on mouseup', async () => {
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    w.find('.see-color-picker__bar--alpha').exists()
    w.find('.see-color-picker__panel').element.dispatchEvent(mouse('mousedown', 200, 0))
    await settle()
    window.dispatchEvent(mouse('mousemove', 100, 50))
    await frame()
    expect(last(w)).toBe('#804040')
    window.dispatchEvent(mouse('mouseup', 100, 50))
    await settle()
    expect(w.emitted('onFinish')).toHaveLength(1)
    w.unmount()
  })

  it('cancels a pending move frame on unmount', async () => {
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000' } })
    const panel = w.find('.see-color-picker__panel')
    await panel.trigger('touchstart', { touches: [{ clientX: 100, clientY: 50 }] })
    await settle()
    expect(last(w)).toBe('#804040')
    await panel.trigger('touchmove', { touches: [{ clientX: 10, clientY: 90 }] })
    const cancel = vi.spyOn(globalThis, 'cancelAnimationFrame')
    w.unmount()
    // 卸载时应取消尚未执行的移动帧
    expect(cancel).toHaveBeenCalled()
    await frame()
  })

  it('supports keyboard adjustment on panel, hue and alpha sliders', async () => {
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000', isShowAlpha: true } })
    const panel = w.find('.see-color-picker__panel')
    expect(panel.attributes('role')).toBe('slider')
    expect(panel.attributes('tabindex')).toBe('0')
    await panel.trigger('keydown', { key: 'ArrowLeft' })
    expect(last(w)).toBe('#ff0303')
    await panel.trigger('keydown', { key: 'ArrowDown' })
    expect(last(w)).toBe('#fc0303')
    await panel.trigger('keydown', { key: 'Home' })
    expect(last(w)).toBe('#fcfcfc')
    expect(w.emitted('onFinish')?.length).toBe(3)

    const hue = w.find('.see-color-picker__bar--hue')
    expect(hue.attributes('tabindex')).toBe('0')
    await hue.trigger('keydown', { key: 'End' })
    expect(hue.attributes('aria-valuenow')).toBe('360')

    const alpha = w.find('.see-color-picker__bar--alpha')
    await alpha.trigger('keydown', { key: 'ArrowLeft' })
    expect(alpha.attributes('aria-valuenow')).toBe('99')
    await alpha.trigger('keydown', { key: 'Home' })
    expect(alpha.attributes('aria-valuenow')).toBe('0')
    expect(last(w)).toMatch(/00$/)
    w.unmount()
  })

  it('selects a swatch with Enter or Space', async () => {
    const w = mount(SeeColorPicker, { props: { modelValue: '#000000', swatches: ['#07c160', '#1989fa'] } })
    const items = w.findAll('.see-color-picker__swatch-item')
    expect(items[0].attributes('role')).toBe('button')
    expect(items[0].attributes('tabindex')).toBe('0')
    await items[1].trigger('keydown', { key: 'Enter' })
    expect(last(w)).toBe('#1989fa')
    await items[0].trigger('keydown', { key: ' ' })
    expect(last(w)).toBe('#07c160')
    w.unmount()
  })

  it('ignores keyboard input when disabled', async () => {
    const w = mount(SeeColorPicker, { props: { modelValue: '#ff0000', isDisabled: true } })
    const panel = w.find('.see-color-picker__panel')
    expect(panel.attributes('tabindex')).toBe('-1')
    await panel.trigger('keydown', { key: 'ArrowLeft' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
    w.unmount()
  })
})
