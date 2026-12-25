import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeSlider from '../../uni_modules/see-u-ui/components/see-slider/see-slider.vue'

describe('SeeSlider', () => {
  it('renders a single slider thumb by default', () => {
    const wrapper = mount(SeeSlider, { props: { modelValue: 30 } })
    const thumbs = wrapper.findAll('[role="slider"]')
    expect(thumbs).toHaveLength(1)
    expect(thumbs[0].attributes('aria-valuenow')).toBe('30')
    expect(thumbs[0].attributes('aria-valuemin')).toBe('0')
    expect(thumbs[0].attributes('aria-valuemax')).toBe('100')
  })

  it('supports custom min / max', () => {
    const wrapper = mount(SeeSlider, { props: { modelValue: 5, min: 0, max: 10 } })
    const thumb = wrapper.find('[role="slider"]')
    expect(thumb.attributes('aria-valuemin')).toBe('0')
    expect(thumb.attributes('aria-valuemax')).toBe('10')
    expect(thumb.attributes('aria-valuenow')).toBe('5')
  })

  it('renders two thumbs in range mode', () => {
    const wrapper = mount(SeeSlider, { props: { modelValue: [20, 80], isRange: true } })
    const thumbs = wrapper.findAll('[role="slider"]')
    expect(thumbs).toHaveLength(2)
    expect(thumbs[0].attributes('aria-valuenow')).toBe('20')
    expect(thumbs[0].attributes('aria-label')).toBe('最小值')
    expect(thumbs[1].attributes('aria-valuenow')).toBe('80')
    expect(thumbs[1].attributes('aria-label')).toBe('最大值')
  })

  it('marks disabled via aria-disabled', () => {
    const wrapper = mount(SeeSlider, { props: { modelValue: 10, isDisabled: true } })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    expect(wrapper.find('[role="slider"]').attributes('aria-disabled')).toBe('true')
  })

  it('marks readonly via aria-disabled', () => {
    const wrapper = mount(SeeSlider, { props: { modelValue: 10, isReadonly: true } })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })

  it('applies vertical class', () => {
    const wrapper = mount(SeeSlider, { props: { modelValue: 10, isVertical: true } })
    expect(wrapper.classes().some((c) => c.includes('vertical'))).toBe(true)
  })

  it('shows value text when isShowValue and range', () => {
    const wrapper = mount(SeeSlider, {
      props: { modelValue: [10, 90], isRange: true, isShowValue: true }
    })
    expect(wrapper.text()).toContain('10')
    expect(wrapper.text()).toContain('90')
  })
  it('coalesces rapid touchmove updates and flushes the final value on touchend', async () => {
    ;(HTMLElement.prototype as any).getBoundingClientRect = function () {
      return { left: 0, top: 0, right: 300, bottom: 40, width: 300, height: 40, x: 0, y: 0, toJSON() {} }
    }
    const wrapper = mount(SeeSlider, { props: { modelValue: 10 }, attachTo: document.body })
    await nextTick()
    const track = wrapper.find('.see-slider__track')
    await track.trigger('touchstart', { touches: [{ clientX: 30, clientY: 5 }] })
    await nextTick()
    await new Promise((r) => setTimeout(r, 20))
    const afterStart = wrapper.emitted('update:modelValue')?.length ?? 0
    for (let i = 1; i <= 30; i++) {
      await track.trigger('touchmove', { touches: [{ clientX: 30 + i * 4, clientY: 5 }] })
    }
    await new Promise<void>((resolve) => raf(() => resolve()))
    await nextTick()
    const afterMoves = wrapper.emitted('update:modelValue')?.length ?? 0
    expect(afterMoves - afterStart).toBeLessThan(15)
    expect(afterMoves - afterStart).toBeGreaterThan(0)
    await track.trigger('touchend')
    await nextTick()
    expect(wrapper.emitted('onDragEnd')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([100])
    wrapper.unmount()
  })

  describe('异步手势、禁用与键盘', () => {
    const rect = (width = 300) => {
      ;(HTMLElement.prototype as any).getBoundingClientRect = function () {
        return { left: 0, top: 0, right: width, bottom: 40, width, height: 40, x: 0, y: 0, toJSON() {} }
      }
    }
    const wait = (ms = 40) => new Promise((r) => setTimeout(r, ms))
    const last = (w: ReturnType<typeof mount>) => w.emitted('update:modelValue')?.at(-1)?.[0]

    it('快速点击（测量完成前抬手）后不会停留在拖拽状态', async () => {
      rect()
      const w = mount(SeeSlider, { props: { modelValue: 10 }, attachTo: document.body })
      await nextTick()
      await wait()
      const t = w.find('.see-slider__track')
      const start = t.trigger('touchstart', { touches: [{ clientX: 50, clientY: 5 }] })
      await t.trigger('touchend')
      await start
      await wait()
      expect(last(w)).toBe(50)
      expect(w.emitted('onDragStart')).toHaveLength(1)
      expect(w.emitted('onDragEnd')).toHaveLength(1)
      expect(w.classes()).not.toContain('is-dragging')
      await t.trigger('touchmove', { touches: [{ clientX: 250, clientY: 5 }] })
      await wait()
      expect(last(w)).toBe(50)
      w.unmount()
    })

    it('仅提供 pageX/pageY 的触点不会把值写成空', async () => {
      rect()
      const w = mount(SeeSlider, { props: { modelValue: 10 }, attachTo: document.body })
      await nextTick()
      await wait()
      const t = w.find('.see-slider__track')
      await t.trigger('touchstart', { touches: [{ pageX: 80, pageY: 5 }] })
      await wait()
      expect(last(w)).toBe(80)
      await t.trigger('touchend')
      w.unmount()
    })

    it('轨道测量失败时不会把值重置为最小值', async () => {
      const q: any = {
        in: () => q,
        select: () => q,
        boundingClientRect: (cb: any) => {
          q.cb = cb
          return q
        },
        exec: () => q.cb && q.cb(null)
      }
      const original = (globalThis as any).uni.createSelectorQuery
      ;(globalThis as any).uni.createSelectorQuery = () => q
      const w = mount(SeeSlider, { props: { modelValue: 40 }, attachTo: document.body })
      await nextTick()
      await wait()
      const t = w.find('.see-slider__track')
      await t.trigger('touchstart', { touches: [{ clientX: 150, clientY: 5 }] })
      await wait()
      await t.trigger('touchend')
      expect(w.emitted('update:modelValue')).toBeUndefined()
      w.unmount()
      ;(globalThis as any).uni.createSelectorQuery = original
    })

    it('鼠标拖拽途中禁用会移除 document 监听并不再更新值', async () => {
      rect()
      const w = mount(SeeSlider, { props: { modelValue: 10 }, attachTo: document.body })
      await nextTick()
      await wait()
      const t = w.find('.see-slider__track')
      await t.trigger('mousedown', { clientX: 30, clientY: 5 })
      await wait()
      expect(last(w)).toBe(30)
      await w.setProps({ isDisabled: true })
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 250 }))
      await wait(60)
      expect(last(w)).toBe(30)
      expect(w.emitted('onDragEnd')).toHaveLength(1)
      document.dispatchEvent(new MouseEvent('mouseup'))
      w.unmount()
    })

    it('mousedown 测量期间卸载不会再挂载 document 监听', async () => {
      rect()
      const w = mount(SeeSlider, { props: { modelValue: 10 }, attachTo: document.body })
      await nextTick()
      await wait()
      const addSpy = vi.spyOn(document, 'addEventListener')
      const p = w.find('.see-slider__track').trigger('mousedown', { clientX: 150, clientY: 5 })
      w.unmount()
      await p
      await wait()
      const added = addSpy.mock.calls.map((c) => c[0])
      addSpy.mockRestore()
      expect(added).not.toContain('mousemove')
      expect(added).not.toContain('mouseup')
      expect(w.emitted('onDragStart')).toBeUndefined()
    })

    it('小数步长不会产生浮点误差', async () => {
      rect()
      const w = mount(SeeSlider, { props: { modelValue: 0, step: 0.1, max: 1 }, attachTo: document.body })
      await nextTick()
      await wait()
      const t = w.find('.see-slider__track')
      await t.trigger('touchstart', { touches: [{ clientX: 30, clientY: 5 }] })
      await wait()
      await t.trigger('touchend')
      await t.trigger('touchstart', { touches: [{ clientX: 70, clientY: 5 }] })
      await wait()
      const values = (w.emitted('update:modelValue') || []).map((v) => v[0])
      expect(values).toContain(0.3)
      expect(values).toContain(0.7)
      w.unmount()
    })

    it('滑块可聚焦，方向键按步长调整并受 min/max 限制', async () => {
      const w = mount(SeeSlider, { props: { modelValue: 50, step: 5 } })
      const thumb = w.find('[role="slider"]')
      expect(thumb.attributes('tabindex')).toBe('0')
      expect(thumb.attributes('aria-orientation')).toBe('horizontal')
      await thumb.trigger('keydown', { key: 'ArrowRight' })
      expect(last(w)).toBe(55)
      await w.setProps({ modelValue: 55 })
      await thumb.trigger('keydown', { key: 'ArrowLeft' })
      expect(last(w)).toBe(50)
      await w.setProps({ modelValue: 98, max: 100 })
      await thumb.trigger('keydown', { key: 'ArrowUp' })
      expect(last(w)).toBe(100)
      await w.setProps({ modelValue: 2 })
      await thumb.trigger('keydown', { key: 'Home' })
      expect(last(w)).toBe(0)
      await thumb.trigger('keydown', { key: 'End' })
      expect(last(w)).toBe(100)
      const count = w.emitted('update:modelValue')?.length
      await thumb.trigger('keydown', { key: 'a' })
      expect(w.emitted('update:modelValue')?.length).toBe(count)
      w.unmount()
    })

    it('范围模式下两个滑块不会互相越过，禁用时不可聚焦', async () => {
      const w = mount(SeeSlider, { props: { modelValue: [20, 30], isRange: true, step: 5 } })
      const thumbs = w.findAll('[role="slider"]')
      await thumbs[0].trigger('keydown', { key: 'ArrowRight' })
      expect(last(w)).toEqual([25, 30])
      await w.setProps({ modelValue: [25, 30] })
      await thumbs[0].trigger('keydown', { key: 'ArrowRight' })
      expect(last(w)).toEqual([30, 30])
      await w.setProps({ modelValue: [30, 30] })
      await thumbs[1].trigger('keydown', { key: 'ArrowLeft' })
      expect(last(w)).toEqual([30, 30])
      await thumbs[1].trigger('keydown', { key: 'End' })
      expect(last(w)).toEqual([30, 100])
      await w.setProps({ isDisabled: true })
      expect(w.findAll('[role="slider"]')[0].attributes('tabindex')).toBe('-1')
      const count = w.emitted('update:modelValue')?.length
      await thumbs[0].trigger('keydown', { key: 'ArrowLeft' })
      expect(w.emitted('update:modelValue')?.length).toBe(count)
      w.unmount()
    })
  })
})
