import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeGiftCard from '../../uni_modules/see-u-ui/components/see-gift-card/see-gift-card.vue'

describe('SeeGiftCard (MP-WEIXIN)', () => {
  it('renders masked card number and handles card tap', async () => {
    const wrapper = mount(SeeGiftCard, { props: { title: 'MP 礼品卡', cardNo: '6228000012345678', balance: 66 } })
    expect(wrapper.find('.see-gift-card__title').text()).toBe('MP 礼品卡')
    expect(wrapper.find('.see-gift-card__no').text()).toBe('6228 **** **** 5678')
    expect(wrapper.find('.see-gift-card__balance-value').text()).toBe('¥66.00')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    wrapper.unmount()
  })
})
