import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeDrag from '../../uni_modules/see-u-ui/components/see-drag/see-drag.vue'

describe('SeeDrag', () => {
  const flushFrame = async () => {
    await new Promise<void>((resolve) => {
      raf(() => resolve())
    })
    await nextTick()
  }

  it('renders slot and default position style', () => {
    const wrapper = mount(SeeDrag, {
      props: { left: 10, top: 20 },
      slots: { default: '<div class="child">hi</div>' }
    })
    expect(wrapper.text()).toContain('hi')
    expect(wrapper.attributes('role')).toBe('button')
    const style = wrapper.attributes('style') || ''
    expect(style).toContain('left: 10px')
    expect(style).toContain('top: 20px')
  })

  it('marks lock direction as non-draggable', () => {
    const wrapper = mount(SeeDrag, { props: { direction: 'lock' } })
    expect(wrapper.classes()).not.toContain('see-drag--draggable')
  })

  it('emits onClick when not moved', async () => {
    const wrapper = mount(SeeDrag, { props: { direction: 'lock' } })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })

  it('starts drag and updates offset on move/end', async () => {
    const wrapper = mount(SeeDrag, {
      props: { left: 0, top: 0, width: 40, height: 40, boundary: { top: 0, left: 0, right: 0, bottom: 0 } }
    })
    await wrapper.trigger('touchstart', {
      touches: [{ clientX: 10, clientY: 10 }]
    })
    expect(wrapper.emitted('onDragStart')?.[0]?.[0]).toEqual({ x: 0, y: 0 })

    await wrapper.trigger('touchmove', {
      touches: [{ clientX: 40, clientY: 50 }]
    })
    await flushFrame()
    const dragged = wrapper.emitted('onDrag')?.at(-1)?.[0] as { x: number; y: number }
    expect(dragged.x).toBe(30)
    expect(dragged.y).toBe(40)
    expect(wrapper.emitted('update:offset')?.at(-1)?.[0]).toEqual(dragged)

    await wrapper.trigger('touchend')
    expect(wrapper.emitted('onDragEnd')?.at(-1)?.[0]).toEqual(dragged)
  })

  it('respects x-only direction', async () => {
    const wrapper = mount(SeeDrag, { props: { direction: 'x', left: 0, top: 10, width: 20, height: 20 } })
    await wrapper.trigger('touchstart', { touches: [{ clientX: 0, clientY: 0 }] })
    await wrapper.trigger('touchmove', { touches: [{ clientX: 25, clientY: 40 }] })
    await flushFrame()
    expect(wrapper.emitted('onDrag')?.at(-1)?.[0]).toEqual({ x: 25, y: 10 })
  })

  it('attracts to nearest horizontal edge on end', async () => {
    const wrapper = mount(SeeDrag, {
      props: {
        isAttract: true,
        left: 200,
        top: 10,
        width: 40,
        height: 40,
        boundary: { top: 0, left: 8, right: 8, bottom: 0 }
      }
    })
    await wrapper.trigger('touchstart', { touches: [{ clientX: 0, clientY: 0 }] })
    await wrapper.trigger('touchmove', { touches: [{ clientX: 5, clientY: 0 }] })
    await wrapper.trigger('touchend')
    const end = wrapper.emitted('onDragEnd')?.at(-1)?.[0] as { x: number; y: number }
    expect(typeof end.x).toBe('number')
    expect(end.y).toBe(10)
  })

  it('does not emit click after drag move', async () => {
    const wrapper = mount(SeeDrag, { props: { left: 0, top: 0 } })
    await wrapper.trigger('touchstart', { touches: [{ clientX: 0, clientY: 0 }] })
    await wrapper.trigger('touchmove', { touches: [{ clientX: 20, clientY: 0 }] })
    await wrapper.trigger('touchend')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
  })
  it('coalesces rapid touchmove onDrag to roughly one update per frame', async () => {
    const wrapper = mount(SeeDrag, {
      props: { left: 0, top: 0, width: 40, height: 40, boundary: { top: 0, left: 0, right: 0, bottom: 0 } }
    })
    await wrapper.trigger('touchstart', { touches: [{ clientX: 0, clientY: 0 }] })
    for (let x = 2; x <= 60; x += 2) {
      await wrapper.trigger('touchmove', { touches: [{ clientX: x, clientY: 0 }] })
    }
    const before = wrapper.emitted('onDrag')?.length ?? 0
    await flushFrame()
    const after = wrapper.emitted('onDrag')?.length ?? 0
    // 30 moves; coalesced via rAF
    expect(after).toBeLessThan(15)
    expect(after).toBeGreaterThan(0)
    expect(after).toBeGreaterThanOrEqual(before)
    wrapper.unmount()
  })

  it('allows subsequent click after suppressing the trailing post-drag tap', async () => {
    const wrapper = mount(SeeDrag, { props: { left: 0, top: 0 } })
    await wrapper.trigger('touchstart', { touches: [{ clientX: 0, clientY: 0 }] })
    await wrapper.trigger('touchmove', { touches: [{ clientX: 25, clientY: 0 }] })
    await wrapper.trigger('touchend')
    // 尾随 tap 被屏蔽
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    // 后续独立点击应正常触发
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    wrapper.unmount()
  })

  it('supports keyboard activation (Enter/Space) and disables tabindex when isDisabled', async () => {
    const wrapper = mount(SeeDrag, { props: { left: 0, top: 0 } })
    expect(wrapper.attributes('tabindex')).toBe('0')
    await wrapper.trigger('keydown', { key: 'Enter' })
    await wrapper.trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('onClick')).toHaveLength(2)

    await wrapper.setProps({ isDisabled: true })
    expect(wrapper.attributes('tabindex')).toBe('-1')
    await wrapper.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('onClick')).toHaveLength(2)
    wrapper.unmount()
  })

  it('cancels pending moveRaf when disabled mid-drag or unmounted', async () => {
    const wrapper = mount(SeeDrag, {
      props: { left: 0, top: 0, width: 40, height: 40 }
    })
    await wrapper.trigger('touchstart', { touches: [{ clientX: 0, clientY: 0 }] })
    await wrapper.trigger('touchmove', { touches: [{ clientX: 40, clientY: 20 }] })
    await wrapper.setProps({ isDisabled: true })
    await flushFrame()
    expect(wrapper.emitted('onDrag')).toBeUndefined()
    wrapper.unmount()
  })
})
