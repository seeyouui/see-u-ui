import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeHotelCard from '../../uni_modules/see-u-ui/components/see-hotel-card/see-hotel-card.vue'

const base = {
  name: 'See 酒店 静安店',
  rating: 4.8,
  roomType: '豪华大床房 · 含双早',
  address: '上海市静安区南京西路 100 号',
  checkIn: '12-25 周五',
  checkOut: '12-27 周日',
  nights: 2,
  rooms: 1,
  guests: 2,
  price: 1360
}

describe('SeeHotelCard', () => {
  it('renders hotel info, stay dates, counts and price', () => {
    const wrapper = mount(SeeHotelCard, { props: base })
    expect(wrapper.find('.see-hotel-card__name').text()).toBe('See 酒店 静安店')
    expect(wrapper.find('.see-hotel-card__rating-text').text()).toBe('4.8')
    expect(wrapper.text()).toContain('豪华大床房')
    expect(wrapper.text()).toContain('南京西路')
    const dates = wrapper.findAll('.see-hotel-card__date-text').map((n) => n.text())
    expect(dates).toEqual(['12-25 周五', '12-27 周日'])
    expect(wrapper.find('.see-hotel-card__nights-text').text()).toBe('2 night(s)')
    const counts = wrapper.findAll('.see-hotel-card__guests-text').map((n) => n.text())
    expect(counts).toEqual(['1 room(s)', '2 guest(s)'])
    expect(wrapper.find('.see-hotel-card__amount').text()).toBe('¥1360.00')
    expect(wrapper.find('.see-hotel-card__image').exists()).toBe(false)
    expect(wrapper.classes()).toContain('see-hotel-card--confirmed')
    expect(wrapper.find('.see-hotel-card__button-text').text()).toBe('View order')
    const vm = wrapper.vm as any
    expect(vm.status).toBe('confirmed')
    expect(vm.nights).toBe(2)
    expect(vm.price).toBe('1360.00')
    expect(vm.rating).toBe(4.8)
  })

  it('hides optional fields and shows image', () => {
    const wrapper = mount(SeeHotelCard, { props: { name: 'See 民宿', rooms: 0 } })
    expect(wrapper.find('.see-hotel-card__rating').exists()).toBe(false)
    expect(wrapper.find('.see-hotel-card__room').exists()).toBe(false)
    expect(wrapper.find('.see-hotel-card__address').exists()).toBe(false)
    expect(wrapper.find('.see-hotel-card__guests').exists()).toBe(false)
    expect(wrapper.find('.see-hotel-card__nights-text').text()).toBe('1 night(s)')
    const img = mount(SeeHotelCard, { props: { ...base, image: 'https://www.seeuui.cn/logo.png' } })
    expect(img.find('.see-hotel-card__image').exists()).toBe(true)
  })

  it('normalizes rating, counts, price and decimals', () => {
    const rating = (value: any) => mount(SeeHotelCard, { props: { ...base, rating: value } })
    expect((rating(8).vm as any).rating).toBe(5)
    expect(rating(8).find('.see-hotel-card__rating-text').text()).toBe('5.0')
    expect((rating(-1).vm as any).rating).toBe(0)
    expect((rating(Number.NaN).vm as any).rating).toBe(0)
    expect((rating('4').vm as any).rating).toBe(4)
    expect(rating('4').find('.see-hotel-card__rating-text').text()).toBe('4.0')
    const nights = (value: any) => (mount(SeeHotelCard, { props: { ...base, nights: value } }).vm as any).nights
    expect(nights(2.9)).toBe(2)
    expect(nights('3')).toBe(3)
    expect(nights(-1)).toBe(0)
    expect(nights(Number.NaN)).toBe(0)
    expect(nights(Number.POSITIVE_INFINITY)).toBe(0)
    const guests = mount(SeeHotelCard, { props: { ...base, rooms: 1.7, guests: -3 } })
    expect(guests.findAll('.see-hotel-card__guests-text').map((n) => n.text())).toEqual(['1 room(s)'])
    const amount = (props: Record<string, any>) =>
      mount(SeeHotelCard, { props: { ...base, ...props } })
        .find('.see-hotel-card__amount')
        .text()
    expect(amount({ price: 8.456, decimals: 1 })).toBe('¥8.5')
    expect(amount({ price: 8.456, decimals: 9 })).toBe('¥8.4560')
    expect(amount({ price: 8.456, decimals: -1 })).toBe('¥8')
    expect(amount({ price: 8.456, decimals: Number.NaN })).toBe('¥8.46')
    expect(amount({ price: -3 })).toBe('¥0.00')
    expect(amount({ price: Number.NaN })).toBe('¥0.00')
    expect(amount({ price: Number.POSITIVE_INFINITY })).toBe('¥0.00')
    expect(amount({ price: '6.5', currency: '$' })).toBe('$6.50')
  })

  it('action button emits status without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeHotelCard, { props: base })
    await wrapper.find('.see-hotel-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['confirmed']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const pending = mount(SeeHotelCard, { props: { ...base, status: 'pending' } })
    expect(pending.find('.see-hotel-card__button-text').text()).toBe('Pay')
    await pending.find('.see-hotel-card__button').trigger('tap')
    expect(pending.emitted('onAction')).toEqual([['pending']])
    const completed = mount(SeeHotelCard, { props: { ...base, status: 'completed' } })
    expect(completed.find('.see-hotel-card__button-text').text()).toBe('Book again')
    await completed.find('.see-hotel-card__button').trigger('tap')
    expect(completed.emitted('onAction')).toEqual([['completed']])
  })

  it('cancelled blocks action; unknown status falls back', async () => {
    const statuses = ['pending', 'confirmed', 'checkedIn', 'completed', 'cancelled'] as const
    const texts = statuses.map((status) => {
      const wrapper = mount(SeeHotelCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-hotel-card--' + status)
      return wrapper.find('.see-hotel-card__status').text()
    })
    expect(new Set(texts).size).toBe(5)
    const cancelled = mount(SeeHotelCard, { props: { ...base, status: 'cancelled' } })
    expect(cancelled.find('.see-hotel-card__button').classes()).toContain('see-hotel-card__button--disabled')
    expect(cancelled.find('.see-hotel-card__button').attributes('aria-disabled')).toBe('true')
    expect(cancelled.find('.see-hotel-card__button-text').text()).toBe('Cancelled')
    await cancelled.find('.see-hotel-card__button').trigger('tap')
    expect(cancelled.emitted('onAction')).toBeUndefined()
    await cancelled.trigger('tap')
    expect(cancelled.emitted('onClick')).toHaveLength(1)
    const unknown = mount(SeeHotelCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-hotel-card--confirmed')
    expect((unknown.vm as any).status).toBe('confirmed')
    const custom = mount(SeeHotelCard, { props: { ...base, buttonText: '联系酒店' } })
    expect(custom.find('.see-hotel-card__button-text').text()).toBe('联系酒店')
  })

  it('hidden button, disabled state and aria label', async () => {
    const hidden = mount(SeeHotelCard, { props: { ...base, isShowButton: false } })
    expect(hidden.find('.see-hotel-card__button').exists()).toBe(false)
    const wrapper = mount(SeeHotelCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-hotel-card--disabled')
    await wrapper.find('.see-hotel-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const aria = mount(SeeHotelCard, { props: { ...base, ariaLabel: '我的酒店订单' } })
    expect(aria.attributes('aria-label')).toBe('我的酒店订单')
    const auto = mount(SeeHotelCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Hotel See 酒店 静安店 12-25 周五 12-27 周日 Confirmed')
  })
})
