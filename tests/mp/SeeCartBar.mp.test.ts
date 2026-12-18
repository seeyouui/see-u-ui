import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCartBar from '../../uni_modules/see-u-ui/components/see-cart-bar/see-cart-bar.vue'

describe('SeeCartBar (MP-WEIXIN)', () => {
  it('renders total and emits checkout and select all taps', async () => {
    const wrapper = mount(SeeCartBar, { props: { checkedCount: 3, totalPrice: 30 } })
    expect(wrapper.find('.see-cart-bar__price').text()).toBe('30.00')
    await wrapper.find('.see-cart-bar__btn--checkout').trigger('tap')
    expect(wrapper.emitted('onCheckout')).toHaveLength(1)
    await wrapper.find('.see-cart-bar__check').trigger('tap')
    expect(wrapper.emitted('update:isCheckedAll')?.[0]?.[0]).toBe(true)
    wrapper.unmount()
  })
})
