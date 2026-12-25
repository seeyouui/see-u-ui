import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTicketCard from '../../uni_modules/see-u-ui/components/see-ticket-card/see-ticket-card.vue'

describe('SeeTicketCard (MP-WEIXIN)', () => {
  it('renders grouped code and handles action tap', async () => {
    const wrapper = mount(SeeTicketCard, {
      props: { title: 'MP 门票', time: '2026-12-25 10:00', code: 'MP12345678', seat: 'A1' }
    })
    expect(wrapper.find('.see-ticket-card__title').text()).toBe('MP 门票')
    expect(wrapper.find('.see-ticket-card__code-value').text()).toBe('MP12 3456 78')
    expect(wrapper.findAll('.see-ticket-card__row')).toHaveLength(2)
    await wrapper.find('.see-ticket-card__action').trigger('tap')
    expect(wrapper.emitted('onAction')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })
})
