import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeHotelCard from '../../uni_modules/see-u-ui/components/see-hotel-card/see-hotel-card.vue'

describe('SeeHotelCard (MP-WEIXIN)', () => {
  it('renders stay and handles action tap', async () => {
    const wrapper = mount(SeeHotelCard, {
      props: { name: 'MP 酒店', checkIn: '12-25', checkOut: '12-26', price: 299, status: 'pending' }
    })
    expect(wrapper.find('.see-hotel-card__amount').text()).toBe('¥299.00')
    expect((wrapper.vm as any).status).toBe('pending')
    await wrapper.find('.see-hotel-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['pending']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('cancelled status blocks action', async () => {
    const wrapper = mount(SeeHotelCard, { props: { name: 'MP 酒店', status: 'cancelled', nights: 3.5 } })
    expect((wrapper.vm as any).nights).toBe(3)
    await wrapper.find('.see-hotel-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    wrapper.unmount()
  })
})
