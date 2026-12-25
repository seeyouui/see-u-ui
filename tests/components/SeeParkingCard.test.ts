import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeParkingCard from '../../uni_modules/see-u-ui/components/see-parking-card/see-parking-card.vue'

const base = {
  plate: '粤B·12345',
  lotName: '万象城停车场',
  entryTime: '2026-12-25 10:30',
  duration: 95,
  fee: 12
}

describe('SeeParkingCard', () => {
  it('renders plate, lot, entry, duration and fee', () => {
    const wrapper = mount(SeeParkingCard, { props: base })
    expect(wrapper.find('.see-parking-card__plate').text()).toBe('粤B·12345')
    expect(wrapper.find('.see-parking-card__lot').text()).toBe('万象城停车场')
    expect(wrapper.find('.see-parking-card__duration').text()).toBe('1 h 35 min')
    expect(wrapper.find('.see-parking-card__fee').text()).toBe('¥12.00')
    expect(wrapper.classes()).toContain('see-parking-card--parking')
    expect((wrapper.vm as any).status).toBe('parking')
    expect((wrapper.vm as any).duration).toBe(95)
    expect((wrapper.vm as any).fee).toBe('12.00')
    const empty = mount(SeeParkingCard, { props: { plate: '沪A·88888' } })
    expect(empty.find('.see-parking-card__lot').exists()).toBe(false)
    expect(empty.text()).not.toContain('Entry')
    expect(empty.find('.see-parking-card__duration').text()).toBe('0 min')
  })

  it('formats duration boundaries', () => {
    const text = (duration: any) =>
      mount(SeeParkingCard, { props: { ...base, duration } })
        .find('.see-parking-card__duration')
        .text()
    expect(text(45)).toBe('45 min')
    expect(text(120)).toBe('2 h')
    expect(text(59.9)).toBe('59 min')
    expect(text(-10)).toBe('0 min')
    expect(text(Number.NaN)).toBe('0 min')
    expect(text(Number.POSITIVE_INFINITY)).toBe('0 min')
  })

  it('formats fee with decimals clamping and non-finite fallback', () => {
    const fee = (props: Record<string, any>) =>
      mount(SeeParkingCard, { props: { ...base, ...props } })
        .find('.see-parking-card__fee')
        .text()
    expect(fee({ fee: 8.456, decimals: 1 })).toBe('¥8.5')
    expect(fee({ fee: 8.456, decimals: 0 })).toBe('¥8')
    expect(fee({ fee: 8.456, decimals: 9 })).toBe('¥8.4560')
    expect(fee({ fee: 8.456, decimals: -1 })).toBe('¥8')
    expect(fee({ fee: 8.456, decimals: Number.NaN })).toBe('¥8.46')
    expect(fee({ fee: -3 })).toBe('¥0.00')
    expect(fee({ fee: Number.NaN })).toBe('¥0.00')
    expect(fee({ fee: Number.POSITIVE_INFINITY })).toBe('¥0.00')
    expect(fee({ fee: '6.5', currency: '$' })).toBe('$6.50')
  })

  it('action button emits status without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeParkingCard, { props: base })
    await wrapper.find('.see-parking-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['parking']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const unpaid = mount(SeeParkingCard, { props: { ...base, status: 'unpaid' } })
    await unpaid.find('.see-parking-card__button').trigger('tap')
    expect(unpaid.emitted('onAction')).toEqual([['unpaid']])
  })

  it('paid and finished block action; unknown status falls back', async () => {
    const statuses = ['parking', 'unpaid', 'paid', 'finished'] as const
    const texts = statuses.map((status) => {
      const wrapper = mount(SeeParkingCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-parking-card--' + status)
      return wrapper.find('.see-parking-card__status').text()
    })
    expect(new Set(texts).size).toBe(4)
    for (const status of ['paid', 'finished'] as const) {
      const wrapper = mount(SeeParkingCard, { props: { ...base, status } })
      expect(wrapper.find('.see-parking-card__button').classes()).toContain('see-parking-card__button--disabled')
      expect(wrapper.find('.see-parking-card__button').attributes('aria-disabled')).toBe('true')
      await wrapper.find('.see-parking-card__button').trigger('tap')
      expect(wrapper.emitted('onAction')).toBeUndefined()
      await wrapper.trigger('tap')
      expect(wrapper.emitted('onClick')).toHaveLength(1)
    }
    const unknown = mount(SeeParkingCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-parking-card--parking')
    expect((unknown.vm as any).status).toBe('parking')
    const custom = mount(SeeParkingCard, { props: { ...base, buttonText: '立即支付' } })
    expect(custom.find('.see-parking-card__button-text').text()).toBe('立即支付')
  })

  it('hidden button and disabled block actions', async () => {
    const hidden = mount(SeeParkingCard, { props: { ...base, isShowButton: false } })
    expect(hidden.find('.see-parking-card__button').exists()).toBe(false)
    const wrapper = mount(SeeParkingCard, { props: { ...base, status: 'unpaid', isDisabled: true } })
    expect(wrapper.classes()).toContain('see-parking-card--disabled')
    await wrapper.find('.see-parking-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const aria = mount(SeeParkingCard, { props: { ...base, ariaLabel: '我的停车' } })
    expect(aria.attributes('aria-label')).toBe('我的停车')
    const auto = mount(SeeParkingCard, { props: base })
    expect(auto.attributes('aria-label')).toContain('粤B·12345')
    expect(auto.attributes('aria-label')).toContain('万象城停车场')
  })
})
