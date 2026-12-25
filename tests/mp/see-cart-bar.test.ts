/**
 * SeeCartBar 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、复选框与按钮的 tabindex / aria-disabled、禁用时全选、无效件数与金额
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCartBar from '../../uni_modules/see-u-ui/components/see-cart-bar/see-cart-bar.vue'

describe('SeeCartBar (MP-WEIXIN)', () => {
  it('渲染合计并响应结算与全选点击', async () => {
    const wrapper = mount(SeeCartBar, { props: { checkedCount: 3, totalPrice: 30 } })
    expect(wrapper.find('.see-cart-bar__price').text()).toBe('30.00')
    await wrapper.find('.see-cart-bar__btn--checkout').trigger('tap')
    expect(wrapper.emitted('onCheckout')).toHaveLength(1)
    await wrapper.find('.see-cart-bar__check').trigger('tap')
    expect(wrapper.emitted('update:isCheckedAll')?.[0]?.[0]).toBe(true)
  })

  it('全选复选框与操作按钮带有 tabindex，禁用或未选中时移出 Tab 顺序', () => {
    const w = mount(SeeCartBar, { props: { checkedCount: 2 } })
    expect(w.find('.see-cart-bar__check').attributes('tabindex')).toBe('0')
    expect(w.find('.see-cart-bar__btn--checkout').attributes('tabindex')).toBe('0')
    const empty = mount(SeeCartBar, { props: { checkedCount: 0 } })
    expect(empty.find('.see-cart-bar__btn--checkout').attributes('tabindex')).toBe('-1')
    const d = mount(SeeCartBar, { props: { checkedCount: 2, isDisabled: true } })
    expect(d.find('.see-cart-bar__check').attributes('tabindex')).toBe('-1')
    expect(d.find('.see-cart-bar__check').attributes('aria-disabled')).toBe('true')
  })

  it('禁用时点击全选不触发切换', async () => {
    const d = mount(SeeCartBar, { props: { checkedCount: 2, isDisabled: true } })
    await d.find('.see-cart-bar__check').trigger('tap')
    expect(d.emitted('onCheckAll')).toBeUndefined()
    expect(d.emitted('update:isCheckedAll')).toBeUndefined()
  })

  it('NaN、Infinity 或负数件数视为未选中，小数件数向下取整', async () => {
    for (const checkedCount of [NaN, Infinity, -2]) {
      const w = mount(SeeCartBar, { props: { checkedCount } })
      await w.find('.see-cart-bar__btn--checkout').trigger('tap')
      expect(w.emitted('onCheckout'), String(checkedCount)).toBeUndefined()
      expect(w.find('.see-cart-bar__count').text(), String(checkedCount)).not.toMatch(/NaN|Infinity|-/)
    }
    const f = mount(SeeCartBar, { props: { checkedCount: 2.9 } })
    expect(f.find('.see-cart-bar__btn--checkout').text()).toContain('(2)')
  })

  it('负数、NaN 或 Infinity 合计显示 0.00', () => {
    for (const totalPrice of [-3, NaN, Infinity]) {
      const w = mount(SeeCartBar, { props: { checkedCount: 1, totalPrice } })
      expect(w.find('.see-cart-bar__price').text(), String(totalPrice)).toBe('0.00')
    }
  })

  it('编辑模式下未选中时删除按钮不触发 onDelete', async () => {
    const w = mount(SeeCartBar, { props: { isEdit: true, checkedCount: NaN } })
    await w.find('.see-cart-bar__btn--delete').trigger('tap')
    expect(w.emitted('onDelete')).toBeUndefined()
    expect(w.find('.see-cart-bar__btn--delete').attributes('tabindex')).toBe('-1')
  })
})
