/**
 * SeeNumberBox 微信小程序（MP-WEIXIN）专项测试
 * 验证长按到达边界停止、卸载清理定时器、NaN 钳制与无障碍属性
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeNumberBox from '../../uni_modules/see-u-ui/components/see-number-box/see-number-box.vue'

describe('SeeNumberBox (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('渲染 +/- 按钮与 spinbutton 无障碍属性', () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 3, min: 0, max: 10 } })
    const minus = wrapper.find('.see-number-box__minus')
    const plus = wrapper.find('.see-number-box__plus')
    const input = wrapper.find('.see-number-box__input-inner')

    expect(minus.attributes('role')).toBe('button')
    expect(minus.attributes('aria-label')).toBe('Decrease')
    expect(plus.attributes('role')).toBe('button')
    expect(plus.attributes('aria-label')).toBe('Increase')
    expect(input.attributes('role')).toBe('spinbutton')
    expect(input.attributes('aria-valuenow')).toBe('3')
    expect(input.attributes('aria-valuemin')).toBe('0')
    expect(input.attributes('aria-valuemax')).toBe('10')
  })

  it('长按加到 max 后停止重复，不再空转定时器', async () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 8, step: 1, max: 10, min: 0 } })
    await wrapper.find('.see-number-box__plus').trigger('touchstart')

    // 进入长按（600ms）后开始重复
    vi.advanceTimersByTime(600)
    await nextTick()

    // 再推进足够时间：8->9->10 后应停止
    for (let i = 0; i < 20; i++) {
      vi.advanceTimersByTime(200)
      await nextTick()
    }

    const emits = wrapper.emitted('update:modelValue') || []
    const values = emits.map((e) => e[0] as number)
    expect(values[values.length - 1]).toBe(10)
    // 不应持续产生超过到达 max 所需的更新
    expect(values.filter((v) => v === 10).length).toBeLessThanOrEqual(2)
  })

  it('卸载时清理长按定时器，不再触发 update:modelValue', async () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 1, step: 1, max: 100 } })
    await wrapper.find('.see-number-box__plus').trigger('touchstart')
    vi.advanceTimersByTime(300)
    wrapper.unmount()

    const before = (wrapper.emitted('update:modelValue') || []).length
    vi.advanceTimersByTime(2000)
    expect((wrapper.emitted('update:modelValue') || []).length).toBe(before)
  })

  it('modelValue 为 NaN 时钳制到 min 并纠正', async () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: Number.NaN, min: 2, max: 9 } })
    await nextTick()
    const emitted = wrapper.emitted('update:modelValue')
    expect(emitted?.[0]?.[0]).toBe(2)
  })

  it('到达最小值时 minus 标记 aria-disabled=true', async () => {
    const wrapper = mount(SeeNumberBox, { props: { modelValue: 0, min: 0, max: 5 } })
    expect(wrapper.find('.see-number-box__minus').attributes('aria-disabled')).toBe('true')
    expect(wrapper.find('.see-number-box__plus').attributes('aria-disabled')).toBe('false')
  })
})
