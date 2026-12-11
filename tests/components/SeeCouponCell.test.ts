import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCouponCell from '../../uni_modules/see-u-ui/components/see-coupon-cell/see-coupon-cell.vue'
import type { CouponListItem } from '../../uni_modules/see-u-ui/components/see-coupon-list/type'

const coupons: CouponListItem[] = [
  { id: 1, amount: 50, title: '满减券', status: 'available' },
  { id: 2, discountText: '8折', title: '折扣券', status: 'available' }
]

describe('SeeCouponCell', () => {
  it('shows empty text when no coupons', () => {
    const wrapper = mount(SeeCouponCell, {
      props: { coupons: [], emptyText: '暂无可用' }
    })
    expect(wrapper.find('.see-coupon-cell').attributes('role')).toBe('button')
    expect(wrapper.text()).toContain('暂无可用')
    expect(wrapper.find('.see-coupon-cell__value-text--selected').exists()).toBe(false)
  })

  it('shows available count when not chosen', () => {
    const wrapper = mount(SeeCouponCell, {
      props: { coupons, countText: '有 {count} 张可用' }
    })
    expect(wrapper.text()).toContain('有 2 张可用')
  })

  it('shows selected amount with currency', () => {
    const wrapper = mount(SeeCouponCell, {
      props: { coupons, chosenId: 1, currency: '¥' }
    })
    expect(wrapper.text()).toContain('-¥50')
    expect(wrapper.find('.see-coupon-cell__value-text--selected').exists()).toBe(true)
    expect(wrapper.attributes('aria-label')).toContain('优惠券')
  })

  it('shows discountText when selected', () => {
    const wrapper = mount(SeeCouponCell, {
      props: { coupons, chosenId: 2 }
    })
    expect(wrapper.text()).toContain('8折')
  })

  it('emits onClick when editable', async () => {
    const wrapper = mount(SeeCouponCell, {
      props: { coupons, editable: true }
    })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })

  it('does not emit onClick when not editable', async () => {
    const wrapper = mount(SeeCouponCell, {
      props: { coupons, editable: false }
    })
    expect(wrapper.find('.see-coupon-cell__arrow').exists()).toBe(false)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeFalsy()
  })

  it('supports value slot', () => {
    const wrapper = mount(SeeCouponCell, {
      props: { coupons, chosenId: 1 },
      slots: { value: '<text class="custom-value">CUSTOM</text>' }
    })
    expect(wrapper.find('.custom-value').exists()).toBe(true)
  })
})
