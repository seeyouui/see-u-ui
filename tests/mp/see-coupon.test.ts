/**
 * SeeCoupon 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、按钮语义与禁用状态、已使用 / 已过期卡片点击、无效金额与空字段
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCoupon from '@/uni_modules/see-u-ui/components/see-coupon/see-coupon.vue'

describe('SeeCoupon (MP-WEIXIN)', () => {
  it('渲染金额、条件与按钮', () => {
    const w = mount(SeeCoupon, { props: { amount: 20, condition: '满 100 可用' } })
    expect(w.find('.see-coupon__amount').text()).toBe('20')
    expect(w.find('.see-coupon__condition').text()).toBe('满 100 可用')
    expect(w.find('.see-coupon__button').exists()).toBe(true)
  })

  it('按钮带有 button 语义，点击触发 onButtonClick 且不触发 onClick', async () => {
    const w = mount(SeeCoupon, { props: { amount: 10 } })
    const btn = w.find('.see-coupon__button')
    expect(btn.attributes('role')).toBe('button')
    expect(btn.attributes('tabindex')).toBe('0')
    await btn.trigger('tap')
    expect(w.emitted('onButtonClick')).toHaveLength(1)
    expect(w.emitted('onClick')).toBeFalsy()
  })

  it('点击卡片触发 onClick', async () => {
    const w = mount(SeeCoupon, { props: { amount: 10 } })
    await w.find('.see-coupon').trigger('tap')
    expect(w.emitted('onClick')).toHaveLength(1)
  })

  it('已使用或已过期时卡片点击不触发 onClick，按钮移出 Tab 顺序', async () => {
    for (const status of ['used', 'expired']) {
      const w = mount(SeeCoupon, { props: { amount: 10, status } as never })
      await w.find('.see-coupon').trigger('tap')
      await w.find('.see-coupon__button').trigger('tap')
      expect(w.emitted('onClick'), status).toBeFalsy()
      expect(w.emitted('onButtonClick'), status).toBeFalsy()
      expect(w.find('.see-coupon__button').attributes('tabindex'), status).toBe('-1')
      expect(w.find('.see-coupon__stamp').exists(), status).toBe(true)
    }
  })

  it('禁用时按钮带有 aria-disabled', () => {
    const w = mount(SeeCoupon, { props: { amount: 10, isDisabled: true } })
    expect(w.find('.see-coupon__button').attributes('aria-disabled')).toBe('true')
  })

  it('NaN 金额与 null 字段不渲染为文本', () => {
    const w = mount(SeeCoupon, { props: { amount: NaN, unit: null, tag: null } as never })
    expect(w.find('.see-coupon__amount').text()).toBe('')
    expect(w.find('.see-coupon__unit').text()).toBe('')
    expect(w.find('.see-coupon__tag').exists()).toBe(false)
  })

  it('未知状态回退为可领取', () => {
    const w = mount(SeeCoupon, { props: { amount: 10, status: 'pending' } as never })
    expect(w.find('.see-coupon__button').classes()).not.toContain('see-coupon__button--disabled')
  })
})
