import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeFloatingPanel from '../../uni_modules/see-u-ui/components/see-floating-panel/see-floating-panel.vue'
import type { SeeFloatingPanelExpose } from '../../uni_modules/see-u-ui/components/see-floating-panel/type'

describe('SeeFloatingPanel', () => {
  const flushFrame = async () => {
    await new Promise<void>((resolve) => {
      raf(() => resolve())
    })
    await nextTick()
  }

  beforeEach(() => {
    vi.stubGlobal('uni', {
      getSystemInfoSync: () => ({ windowHeight: 800, screenHeight: 800 })
    })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders header bar and slot content', () => {
    const wrapper = mount(SeeFloatingPanel, {
      slots: { default: '<div class="slot-x">hello</div>' }
    })
    expect(wrapper.find('.see-floating-panel').exists()).toBe(true)
    expect(wrapper.find('.see-floating-panel__bar').exists()).toBe(true)
    expect(wrapper.text()).toContain('hello')
  })

  it('uses default anchors and initial height', async () => {
    const wrapper = mount(SeeFloatingPanel)
    await nextTick()
    const style = wrapper.find('.see-floating-panel').attributes('style') || ''
    // default first anchor 100
    expect(style).toContain('height: 100px')
  })

  it('respects custom anchors and v-model height', async () => {
    const wrapper = mount(SeeFloatingPanel, {
      props: { anchors: [80, 200, 400], height: 200 }
    })
    await nextTick()
    const style = wrapper.find('.see-floating-panel').attributes('style') || ''
    expect(style).toContain('height: 200px')
  })

  it('snapTo by index and emits height change', async () => {
    const wrapper = mount(SeeFloatingPanel, {
      props: { anchors: [80, 200, 400], height: 80 }
    })
    await nextTick()
    const exposed = wrapper.vm as unknown as SeeFloatingPanelExpose
    exposed.snapTo(2)
    await nextTick()
    expect(wrapper.emitted('update:height')?.at(-1)).toEqual([400])
    expect(wrapper.emitted('onHeightChange')?.at(-1)).toEqual([{ height: 400 }])
  })

  it('snapTo by height value', async () => {
    const wrapper = mount(SeeFloatingPanel, {
      props: { anchors: [80, 200, 400], height: 80 }
    })
    await nextTick()
    const exposed = wrapper.vm as unknown as SeeFloatingPanelExpose
    exposed.snapTo(200)
    await nextTick()
    expect(wrapper.emitted('update:height')?.at(-1)).toEqual([200])
  })

  it('applies customClass and safe area class', () => {
    const wrapper = mount(SeeFloatingPanel, {
      props: { customClass: 'my-fp', isSafeArea: true }
    })
    const cls = wrapper.find('.see-floating-panel').classes()
    expect(cls).toContain('my-fp')
    expect(cls).toContain('see-floating-panel--safe')
  })

  it('drags via header touch and snaps', async () => {
    const wrapper = mount(SeeFloatingPanel, {
      props: { anchors: [100, 300], height: 100 }
    })
    await nextTick()
    const header = wrapper.find('.see-floating-panel__header')
    await header.trigger('touchstart', { touches: [{ clientY: 500 }] })
    await header.trigger('touchmove', { touches: [{ clientY: 300 }] })
    await header.trigger('touchend', { changedTouches: [{ clientY: 300 }] })
    await nextTick()
    // delta +200 → 300, snaps to 300
    expect(wrapper.emitted('onHeightChange')?.at(-1)).toEqual([{ height: 300 }])
  })

  it('exposes dialog/slider a11y attributes', async () => {
    const wrapper = mount(SeeFloatingPanel, {
      props: { anchors: [100, 300], height: 100, ariaLabel: '详情面板', ariaHeaderLabel: '拖动手柄' }
    })
    await nextTick()
    const root = wrapper.find('.see-floating-panel')
    expect(root.attributes('role')).toBe('dialog')
    expect(root.attributes('aria-label')).toBe('详情面板')
    const header = wrapper.find('.see-floating-panel__header')
    expect(header.attributes('role')).toBe('slider')
    expect(header.attributes('aria-label')).toBe('拖动手柄')
    expect(header.attributes('aria-valuenow')).toBe('100')
  })
  it('coalesces rapid header touchmove update:height to roughly one update per frame', async () => {
    const wrapper = mount(SeeFloatingPanel, {
      props: { anchors: [100, 400], height: 100 }
    })
    await nextTick()
    const header = wrapper.find('.see-floating-panel__header')
    await header.trigger('touchstart', { touches: [{ clientY: 500 }] })
    for (let i = 1; i <= 30; i++) {
      await header.trigger('touchmove', { touches: [{ clientY: 500 - i * 4 }] })
    }
    const before = wrapper.emitted('update:height')?.length ?? 0
    await flushFrame()
    const after = wrapper.emitted('update:height')?.length ?? 0
    expect(after).toBeLessThan(15)
    expect(after).toBeGreaterThan(0)
    expect(after).toBeGreaterThanOrEqual(before)
    await header.trigger('touchend', { changedTouches: [{ clientY: 380 }] })
    wrapper.unmount()
  })

  it('cancels pending moveRaf on unmount and ignores snapTo after unmount', async () => {
    const onUpdateHeight = vi.fn()
    const wrapper = mount(SeeFloatingPanel, {
      props: { anchors: [100, 300], height: 100, 'onUpdate:height': onUpdateHeight } as never
    })
    await nextTick()
    const header = wrapper.find('.see-floating-panel__header')
    await header.trigger('touchstart', { touches: [{ clientY: 500 }] })
    await header.trigger('touchmove', { touches: [{ clientY: 320 }] })
    const before = onUpdateHeight.mock.calls.length
    const exposed = wrapper.vm as unknown as SeeFloatingPanelExpose
    wrapper.unmount()
    await flushFrame()
    exposed.snapTo(300)
    expect(onUpdateHeight.mock.calls.length).toBe(before)
  })

  it('snapTo during drag cancels pending moveRaf so the snapped height is not overwritten', async () => {
    const wrapper = mount(SeeFloatingPanel, {
      props: { anchors: [100, 250, 400], height: 100 }
    })
    await nextTick()
    const header = wrapper.find('.see-floating-panel__header')
    await header.trigger('touchstart', { touches: [{ clientY: 500 }] })
    await header.trigger('touchmove', { touches: [{ clientY: 360 }] })
    const exposed = wrapper.vm as unknown as SeeFloatingPanelExpose
    exposed.snapTo(400)
    await flushFrame()
    expect(wrapper.find('.see-floating-panel').attributes('style')).toContain('height: 400px')
    wrapper.unmount()
  })

  it('supports keyboard stepping (ArrowUp, ArrowDown, Home, End) on the slider header', async () => {
    const wrapper = mount(SeeFloatingPanel, {
      props: { anchors: [100, 250, 400], height: 100 }
    })
    await nextTick()
    const header = wrapper.find('.see-floating-panel__header')
    expect(header.attributes('tabindex')).toBe('0')
    await header.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.emitted('onHeightChange')?.at(-1)).toEqual([{ height: 250 }])
    await header.trigger('keydown', { key: 'End' })
    expect(wrapper.emitted('onHeightChange')?.at(-1)).toEqual([{ height: 400 }])
    await header.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.emitted('onHeightChange')?.at(-1)).toEqual([{ height: 250 }])
    await header.trigger('keydown', { key: 'Home' })
    expect(wrapper.emitted('onHeightChange')?.at(-1)).toEqual([{ height: 100 }])
    wrapper.unmount()
  })
})
