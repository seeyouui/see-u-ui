/**
 * SeeSubmitBar 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、提交与禁用/加载保护、提交按钮 aria-disabled、无效金额与小数位数、null 文案
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSubmitBar from '../../uni_modules/see-u-ui/components/see-submit-bar/see-submit-bar.vue'

describe('SeeSubmitBar (MP-WEIXIN)', () => {
  it('渲染金额并在点击提交按钮时触发 onSubmit', async () => {
    const w = mount(SeeSubmitBar, { props: { price: 30.5 } })
    expect(w.find('.see-submit-bar').attributes('role')).toBe('region')
    expect(w.find('.see-submit-bar__price').text()).toBe('30')
    expect(w.find('.see-submit-bar__decimal').text()).toBe('.50')
    await w.find('button').trigger('click')
    expect(w.emitted('onSubmit')).toHaveLength(1)
  })

  it('禁用或加载中时提交按钮带有 aria-disabled，点击不触发 onSubmit', async () => {
    for (const props of [{ isDisabled: true }, { isLoading: true }] as { isDisabled?: boolean; isLoading?: boolean }[]) {
      const w = mount(SeeSubmitBar, { props })
      expect(w.find('button').attributes('aria-disabled')).toBe('true')
      await w.find('button').trigger('click')
      expect(w.emitted('onSubmit'), JSON.stringify(props)).toBeUndefined()
    }
  })

  it('负数、NaN 或 Infinity 金额显示 0.00', () => {
    for (const price of [-3, NaN, Infinity]) {
      const w = mount(SeeSubmitBar, { props: { price } })
      expect(w.find('.see-submit-bar__price').text(), String(price)).toBe('0')
      expect(w.find('.see-submit-bar__decimal').text(), String(price)).toBe('.00')
    }
  })

  it('decimalLength 为 NaN 时回退两位小数，超出范围时不抛错', () => {
    const w = mount(SeeSubmitBar, { props: { price: 3, decimalLength: NaN } })
    expect(w.find('.see-submit-bar__decimal').text()).toBe('.00')
    expect(() => mount(SeeSubmitBar, { props: { price: 3, decimalLength: Infinity } })).not.toThrow()
    expect(() => mount(SeeSubmitBar, { props: { price: 3, decimalLength: 200 } })).not.toThrow()
    const f = mount(SeeSubmitBar, { props: { price: 3.14159, decimalLength: 2.9 } })
    expect(f.find('.see-submit-bar__decimal').text()).toBe('.14')
  })

  it('label、currency 或 buttonText 为 null 时回退为默认文案', () => {
    const w = mount(SeeSubmitBar, { props: { label: null, currency: null, buttonText: null } as never })
    expect(w.find('.see-submit-bar__label').text()).toBe('合计：')
    expect(w.find('.see-submit-bar__currency').text()).toBe('¥')
    expect(w.find('button').text()).toBe('提交订单')
  })
})
