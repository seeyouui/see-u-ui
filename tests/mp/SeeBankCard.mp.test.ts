import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeBankCard from '../../uni_modules/see-u-ui/components/see-bank-card/see-bank-card.vue'

describe('SeeBankCard (MP-WEIXIN)', () => {
  it('renders masked number and handles tap', async () => {
    const wrapper = mount(SeeBankCard, {
      props: { bankName: 'MP Bank', cardNumber: '6222021234567890', cardType: 'credit' }
    })
    expect(wrapper.find('.see-bank-card__number').text()).toContain('6222')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    wrapper.unmount()
  })
})
