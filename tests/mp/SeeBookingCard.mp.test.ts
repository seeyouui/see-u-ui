import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeBookingCard from '../../uni_modules/see-u-ui/components/see-booking-card/see-booking-card.vue'

describe('SeeBookingCard (MP-WEIXIN)', () => {
  it('renders booking info and handles cancel and detail taps', async () => {
    const wrapper = mount(SeeBookingCard, { props: { title: 'MP 预约', dateText: '2026-12-26', status: 'pending' } })
    expect(wrapper.find('.see-booking-card__title').text()).toBe('MP 预约')
    expect(wrapper.classes()).toContain('see-booking-card--pending')
    await wrapper.find('.see-booking-card__button--plain').trigger('tap')
    expect(wrapper.emitted('onCancel')).toHaveLength(1)
    await wrapper.findAll('.see-booking-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })
})
