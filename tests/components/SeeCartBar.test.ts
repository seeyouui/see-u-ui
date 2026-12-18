import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCartBar from '../../uni_modules/see-u-ui/components/see-cart-bar/see-cart-bar.vue'

describe('SeeCartBar', () => {
  it('renders total, count and checkout label with count', async () => {
    const wrapper = mount(SeeCartBar, { props: { checkedCount: 2, totalPrice: '148.5' } })
    expect(wrapper.find('.see-cart-bar__price').text()).toBe('148.50')
    expect(wrapper.find('.see-cart-bar__count').text()).toContain('2')
    expect(wrapper.find('.see-cart-bar__btn--checkout').text()).toContain('(2)')
    expect(wrapper.classes()).toContain('see-cart-bar--fixed')
    await wrapper.find('.see-cart-bar__btn--checkout').trigger('tap')
    expect(wrapper.emitted('onCheckout')).toHaveLength(1)
  })

  it('toggles select all and emits v-model update', async () => {
    const wrapper = mount(SeeCartBar, { props: { isCheckedAll: false, checkedCount: 1 } })
    await wrapper.find('.see-cart-bar__check').trigger('tap')
    expect(wrapper.emitted('update:isCheckedAll')?.[0]?.[0]).toBe(true)
    expect(wrapper.emitted('onCheckAll')?.[0]?.[0]).toBe(true)
    const on = mount(SeeCartBar, { props: { isCheckedAll: true, checkedCount: 1 } })
    expect(on.find('.see-cart-bar__box--on').exists()).toBe(true)
    await on.find('.see-cart-bar__check').trigger('tap')
    expect(on.emitted('onCheckAll')?.[0]?.[0]).toBe(false)
  })

  it('disables checkout when nothing is selected or disabled', async () => {
    const empty = mount(SeeCartBar, { props: { checkedCount: 0 } })
    expect(empty.find('.see-cart-bar__btn--disabled').exists()).toBe(true)
    await empty.find('.see-cart-bar__btn--checkout').trigger('tap')
    expect(empty.emitted('onCheckout')).toBeUndefined()
    const disabled = mount(SeeCartBar, { props: { checkedCount: 2, isDisabled: true } })
    await disabled.find('.see-cart-bar__btn--checkout').trigger('tap')
    expect(disabled.emitted('onCheckout')).toBeUndefined()
  })

  it('edit mode shows delete instead of total and emits onDelete', async () => {
    const wrapper = mount(SeeCartBar, { props: { isEdit: true, checkedCount: 1, deleteText: '移除' } })
    expect(wrapper.find('.see-cart-bar__total').exists()).toBe(false)
    expect(wrapper.find('.see-cart-bar__btn--checkout').exists()).toBe(false)
    expect(wrapper.find('.see-cart-bar__btn--delete').text()).toBe('移除')
    await wrapper.find('.see-cart-bar__btn--delete').trigger('tap')
    expect(wrapper.emitted('onDelete')).toHaveLength(1)
  })
})
