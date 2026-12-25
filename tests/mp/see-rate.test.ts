/**
 * SeeRate 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端点击评分、半星、清除、禁用 / 只读，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeRate from '../../uni_modules/see-u-ui/components/see-rate/see-rate.vue'

const lastValue = (w: ReturnType<typeof mount>) => w.emitted('update:modelValue')?.at(-1)?.[0]

describe('SeeRate (MP-WEIXIN)', () => {
  it('点击整星更新评分', async () => {
    const w = mount(SeeRate, { props: { modelValue: 0, count: 5 } })
    await w.findAll('.see-rate__half--right')[3].trigger('click')
    expect(lastValue(w)).toBe(4)
    expect(w.emitted('onChange')?.[0]?.[0]).toBe(4)
  })

  it('半星模式点击左半星得到 x.5', async () => {
    const w = mount(SeeRate, { props: { modelValue: 0, allowHalf: true } })
    await w.findAll('.see-rate__half--left')[2].trigger('click')
    expect(lastValue(w)).toBe(2.5)
  })

  it('isClearable 时再次点击相同评分清零', async () => {
    const w = mount(SeeRate, { props: { modelValue: 3, isClearable: true } })
    await w.findAll('.see-rate__half--right')[2].trigger('click')
    expect(lastValue(w)).toBe(0)
  })

  it('禁用与只读时点击不触发更新', async () => {
    const d = mount(SeeRate, { props: { modelValue: 1, isDisabled: true } })
    await d.findAll('.see-rate__half--right')[3].trigger('click')
    expect(d.emitted('update:modelValue')).toBeUndefined()
    const r = mount(SeeRate, { props: { modelValue: 1, isReadonly: true } })
    await r.findAll('.see-rate__half--right')[3].trigger('click')
    expect(r.emitted('update:modelValue')).toBeUndefined()
  })

  it('暴露 slider 语义与可聚焦状态，半星点击区对读屏隐藏', () => {
    const w = mount(SeeRate, { props: { modelValue: 2, allowHalf: true } })
    expect(w.attributes('role')).toBe('slider')
    expect(w.attributes('aria-valuenow')).toBe('2')
    expect(w.attributes('tabindex')).toBe('0')
    expect(w.find('.see-rate__half--left').attributes('aria-hidden')).toBe('true')
    const d = mount(SeeRate, { props: { modelValue: 2, isDisabled: true } })
    expect(d.attributes('tabindex')).toBe('-1')
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeeRate, { props: { modelValue: 2 } })
    await w.trigger('keydown', { key: 'ArrowRight' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
