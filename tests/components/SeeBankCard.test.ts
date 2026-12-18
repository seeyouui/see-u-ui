import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeBankCard from '../../uni_modules/see-u-ui/components/see-bank-card/see-bank-card.vue'

describe('SeeBankCard', () => {
  it('masks and groups card number, shows type label', () => {
    const wrapper = mount(SeeBankCard, {
      props: {
        bankName: 'SeeYou Bank',
        cardNumber: '6222021234567890',
        cardType: 'debit',
        holderName: 'MIKE'
      }
    })
    expect(wrapper.find('.see-bank-card__bank').text()).toBe('SeeYou Bank')
    expect(wrapper.find('.see-bank-card__number').text()).toMatch(/6222/)
    expect(wrapper.find('.see-bank-card__number').text()).toMatch(/7890/)
    expect(wrapper.find('.see-bank-card__number').text()).toContain('*')
    expect(wrapper.find('.see-bank-card__type').text().length).toBeGreaterThan(0)
    expect(wrapper.find('.see-bank-card__holder').text()).toBe('MIKE')
  })

  it('shows full number when not masked and emits onClick', async () => {
    const wrapper = mount(SeeBankCard, {
      props: {
        cardNumber: '6222021234567890',
        isMasked: false,
        isSelected: true
      }
    })
    expect(wrapper.find('.see-bank-card__number').text()).toBe('6222 0212 3456 7890')
    expect(wrapper.classes()).toContain('see-bank-card--selected')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('does not emit when disabled', async () => {
    const wrapper = mount(SeeBankCard, {
      props: { cardNumber: '1234', isDisabled: true }
    })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
  })
})
