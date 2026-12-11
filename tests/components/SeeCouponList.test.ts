import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCouponList from '../../uni_modules/see-u-ui/components/see-coupon-list/see-coupon-list.vue'
import type { CouponListItem } from '../../uni_modules/see-u-ui/components/see-coupon-list/type'

const coupons: CouponListItem[] = [
  { id: 1, amount: 50, title: '满减券', status: 'available' },
  { id: 2, discountText: '8折', title: '折扣券', status: 'available' }
]

const disabled: CouponListItem[] = [{ id: 3, amount: 20, title: '新人券', reason: '未满足门槛', status: 'expired' }]

describe('SeeCouponList', () => {
  it('renders tabs with counts and a11y roles', () => {
    const wrapper = mount(SeeCouponList, {
      props: { modelValue: 1, coupons, disabledCoupons: disabled }
    })
    expect(wrapper.find('.see-coupon-list').attributes('role')).toBe('region')
    expect(wrapper.find('[role="tablist"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('可使用(2)')
    expect(wrapper.text()).toContain('满减券')
  })

  it('emits update and onChange when selecting', async () => {
    const wrapper = mount(SeeCouponList, {
      props: { modelValue: 1, coupons }
    })
    await wrapper.findAll('.see-coupon-list__row')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2])
    expect(wrapper.emitted('onChange')?.[0]?.[0]).toMatchObject({ id: 2 })
  })

  it('clears selection when tapping selected coupon', async () => {
    const wrapper = mount(SeeCouponList, {
      props: { modelValue: 1, coupons }
    })
    await wrapper.findAll('.see-coupon-list__row')[0].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
    expect(wrapper.emitted('onChange')?.[0]?.[0]).toBeNull()
  })

  it('switches to disabled tab and shows disabled coupons', async () => {
    const wrapper = mount(SeeCouponList, {
      props: { coupons, disabledCoupons: disabled }
    })
    await wrapper.findAll('.see-coupon-list__tab')[1].trigger('tap')
    expect(wrapper.text()).toContain('新人券')
  })

  it('shows empty slot', () => {
    const wrapper = mount(SeeCouponList, {
      props: { coupons: [] },
      slots: { empty: '<text class="custom-empty">空</text>' }
    })
    expect(wrapper.find('.custom-empty').exists()).toBe(true)
  })

  it('exposes radio a11y on enabled rows and tab controls', async () => {
    const wrapper = mount(SeeCouponList, {
      props: { modelValue: 1, coupons }
    })
    const rows = wrapper.findAll('.see-coupon-list__row')
    expect(rows[0].attributes('role')).toBe('radio')
    expect(rows[0].attributes('aria-checked')).toBe('true')
    expect(rows[1].attributes('aria-checked')).toBe('false')
    expect(wrapper.find('#see-coupon-list-tab-enabled').attributes('aria-controls')).toBe('see-coupon-list-panel-enabled')
  })
})
