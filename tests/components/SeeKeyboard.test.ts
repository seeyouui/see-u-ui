import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeKeyboard from '../../uni_modules/see-u-ui/components/see-keyboard/see-keyboard.vue'

describe('SeeKeyboard', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  async function mountOpen(props: Record<string, unknown> = {}) {
    const wrapper = mount(SeeKeyboard, { props: { modelValue: true, type: 'number', ...props } })
    await nextTick()
    // open() sets isAnimating until KEYBOARD_ANIMATION_DURATION (300ms)
    vi.advanceTimersByTime(320)
    await nextTick()
    return wrapper
  }

  it('renders when modelValue true', async () => {
    const wrapper = await mountOpen()
    expect(wrapper.find('.see-keyboard').exists()).toBe(true)
    expect(wrapper.findAll('.see-keyboard__key').length).toBeGreaterThan(9)
  })

  it('hides when modelValue false', () => {
    const wrapper = mount(SeeKeyboard, { props: { modelValue: false } })
    expect(wrapper.find('.see-keyboard').exists()).toBe(false)
  })

  it('emits onInput when digit pressed', async () => {
    const wrapper = await mountOpen()
    const keys = wrapper.findAll('.see-keyboard__key')
    const digit = keys.find((k) => k.text().trim() === '1')
    expect(digit).toBeTruthy()
    await digit!.trigger('click')
    expect(wrapper.emitted('onInput')?.[0]).toEqual(['1'])
  })

  it('emits onDelete for delete key', async () => {
    const wrapper = await mountOpen({ isShowDelete: true })
    const del = wrapper.find('.see-keyboard__key--delete')
    expect(del.exists()).toBe(true)
    await del.trigger('click')
    expect(wrapper.emitted('onDelete')).toBeTruthy()
  })

  it('emits onConfirm and closes', async () => {
    const wrapper = await mountOpen({ isShowConfirm: true, isShowToolbar: true })
    await wrapper.find('.see-keyboard__confirm-btn').trigger('click')
    expect(wrapper.emitted('onConfirm')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')?.flat()).toContain(false)
  })

  it('closes on overlay click when enabled', async () => {
    const wrapper = await mountOpen({ isOverlay: true, isCloseOnClickOverlay: true })
    await wrapper.find('.see-keyboard__overlay').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.flat()).toContain(false)
    expect(wrapper.emitted('onClose')).toBeTruthy()
  })

  it('shows title in toolbar', async () => {
    const wrapper = await mountOpen({ isShowToolbar: true, title: '安全键盘' })
    expect(wrapper.text()).toContain('安全键盘')
  })

  describe('动画打断与长按删除回归', () => {
    it('打开动画中可立即关闭', async () => {
      vi.useFakeTimers()
      try {
        const wrapper = mount(SeeKeyboard, { props: { modelValue: false } })
        await wrapper.setProps({ modelValue: true })
        await nextTick()
        expect(wrapper.find('.see-keyboard').exists()).toBe(true)
        await wrapper.setProps({ modelValue: false })
        await nextTick()
        expect(wrapper.find('.see-keyboard').exists()).toBe(false)
      } finally {
        vi.useRealTimers()
      }
    })

    it('根节点包含 role="dialog"', async () => {
      const wrapper = mount(SeeKeyboard, { props: { modelValue: true, title: '键盘' } })
      await nextTick()
      expect(wrapper.find('.see-keyboard').attributes('role')).toBe('dialog')
    })
  })
})
