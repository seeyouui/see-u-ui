import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeOrderCard from '../../uni_modules/see-u-ui/components/see-order-card/see-order-card.vue'

const items = [
  { title: '耳机', desc: '白色', price: 99, num: 1 },
  { title: '支架', price: '49.5', num: 2 }
]

describe('SeeOrderCard', () => {
  it('renders shop, status, items and computes count and total', () => {
    const wrapper = mount(SeeOrderCard, { props: { shopName: 'See 官方旗舰店', status: 'pending', orderNo: 'A1', items } })
    expect(wrapper.find('.see-order-card__shop').text()).toBe('See 官方旗舰店')
    expect(wrapper.find('.see-order-card__status--pending').exists()).toBe(true)
    expect(wrapper.find('.see-order-card__no').text()).toContain('A1')
    expect(wrapper.findAll('.see-order-card__item')).toHaveLength(2)
    expect(wrapper.findAll('.see-order-card__price')[1].text()).toBe('¥49.50')
    expect(wrapper.find('.see-order-card__count').text()).toContain('3')
    expect(wrapper.find('.see-order-card__total').text()).toBe('¥198.00')
    const vm = wrapper.vm as any
    expect(vm.totalNum).toBe(3)
    expect(vm.totalAmount).toBe('198.00')
  })

  it('uses totalPrice when provided and custom status text', () => {
    const wrapper = mount(SeeOrderCard, { props: { items, totalPrice: 180, statusText: '退款中', currency: '$' } })
    expect(wrapper.find('.see-order-card__total').text()).toBe('$180.00')
    expect(wrapper.find('.see-order-card__status').text()).toBe('退款中')
  })

  it('emits default actions, item click and card click', async () => {
    const wrapper = mount(SeeOrderCard, { props: { status: 'shipped', items } })
    const actions = wrapper.findAll('.see-order-card__action')
    expect(actions).toHaveLength(2)
    await actions[1].trigger('tap')
    expect(wrapper.emitted('onAction')?.[0]?.[0]).toBe('confirm')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.findAll('.see-order-card__item')[1].trigger('tap')
    expect(wrapper.emitted('onItemClick')?.[0]?.[1]).toBe(1)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('hides actions and blocks events when disabled', async () => {
    const hidden = mount(SeeOrderCard, { props: { items, isActions: false } })
    expect(hidden.find('.see-order-card__actions').exists()).toBe(false)
    const wrapper = mount(SeeOrderCard, { props: { items, isDisabled: true } })
    await wrapper.trigger('tap')
    await wrapper.findAll('.see-order-card__action')[0].trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    expect(wrapper.emitted('onAction')).toBeUndefined()
  })
})
