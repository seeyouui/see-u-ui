import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeOrderCard from '../../uni_modules/see-u-ui/components/see-order-card/see-order-card.vue'

describe('SeeOrderCard (MP-WEIXIN)', () => {
  it('renders items and emits default action tap', async () => {
    const wrapper = mount(SeeOrderCard, { props: { shopName: 'MP 店铺', status: 'pending', items: [{ title: '商品', price: 10, num: 2 }] } })
    expect(wrapper.find('.see-order-card__shop').text()).toBe('MP 店铺')
    expect(wrapper.find('.see-order-card__total').text()).toBe('¥20.00')
    await wrapper.findAll('.see-order-card__action')[1].trigger('tap')
    expect(wrapper.emitted('onAction')?.[0]?.[0]).toBe('pay')
    wrapper.unmount()
  })
})
