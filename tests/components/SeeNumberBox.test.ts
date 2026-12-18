import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeNumberBox from '../../uni_modules/see-u-ui/components/see-number-box/see-number-box.vue'

describe('SeeNumberBox', () => {
  it('renders minus/plus controls', () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 1 } })
    expect(wrapper.find('.see-number-box__minus').exists()).toBe(true)
    expect(wrapper.find('.see-number-box__plus').exists()).toBe(true)
  })

  it('increments on plus click', async () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 1, step: 1 } })
    await wrapper.find('.see-number-box__plus').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2])
    expect(wrapper.emitted('onPlus')).toBeTruthy()
  })

  it('decrements on minus click', async () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 2, step: 1 } })
    await wrapper.find('.see-number-box__minus').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([1])
    expect(wrapper.emitted('onMinus')).toBeTruthy()
  })

  it('emits onOverlimit when step would exceed max', async () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 4, step: 2, max: 5 } })
    await wrapper.find('.see-number-box__plus').trigger('click')
    expect(wrapper.emitted('onOverlimit')).toBeTruthy()
  })

  it('does not change when disabled', async () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 1, isDisabled: true } })
    await wrapper.find('.see-number-box__plus').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('applies size class', () => {
    const wrapper = mount(SeeNumberBox, { props: { size: 'large' } })
    expect(wrapper.classes().some((c) => c.includes('large'))).toBe(true)
  })

  describe('长按边界停止与 NaN/无障碍回归', () => {
    it('长按加到 max 后停止重复定时器', async () => {
      vi.useFakeTimers()
      try {
        const wrapper = mount(SeeNumberBox, { props: { modelValue: 9, step: 1, max: 10 } })
        await wrapper.find('.see-number-box__plus').trigger('mousedown')
        vi.advanceTimersByTime(600)
        for (let i = 0; i < 10; i++) vi.advanceTimersByTime(200)
        const values = (wrapper.emitted('update:modelValue') || []).map((e) => e[0] as number)
        expect(values[values.length - 1]).toBe(10)
        expect(values.filter((v) => v === 10).length).toBeLessThanOrEqual(2)
      } finally {
        vi.useRealTimers()
      }
    })

    it('NaN modelValue 被钳制到 min', async () => {
      const wrapper = mount(SeeNumberBox, { props: { modelValue: Number.NaN, min: 1, max: 5 } })
      expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(1)
    })

    it('按钮与输入框包含无障碍属性', () => {
      const wrapper = mount(SeeNumberBox, { props: { modelValue: 2, min: 0, max: 8 } })
      expect(wrapper.find('.see-number-box__minus').attributes('role')).toBe('button')
      expect(wrapper.find('.see-number-box__plus').attributes('role')).toBe('button')
      expect(wrapper.find('.see-number-box__input-inner').attributes('role')).toBe('spinbutton')
    })
  })
})
