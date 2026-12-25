import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeReceiptCard from '../../uni_modules/see-u-ui/components/see-receipt-card/see-receipt-card.vue'

const items = [
  { label: '拿铁', value: '¥22.00' },
  { label: '可颂', value: '¥14.50' }
]

const base = {
  merchant: 'See 咖啡',
  receiptNo: 'R20261225001',
  timeText: '2026-12-25 12:30',
  amount: 36.5,
  items
}

describe('SeeReceiptCard', () => {
  it('renders merchant, receipt no, time, items and amount', () => {
    const wrapper = mount(SeeReceiptCard, { props: base })
    expect(wrapper.find('.see-receipt-card__merchant').text()).toBe('See 咖啡')
    expect(wrapper.text()).toContain('R20261225001')
    expect(wrapper.text()).toContain('2026-12-25 12:30')
    expect(wrapper.findAll('.see-receipt-card__item')).toHaveLength(2)
    expect(wrapper.find('.see-receipt-card__amount').text()).toBe('¥36.50')
    expect(wrapper.classes()).toContain('see-receipt-card--issued')
    expect((wrapper.vm as any).status).toBe('issued')
    expect((wrapper.vm as any).amount).toBe('36.50')
    expect((wrapper.vm as any).itemCount).toBe(2)
    const empty = mount(SeeReceiptCard, { props: { merchant: 'See 书店' } })
    expect(empty.find('.see-receipt-card__items').exists()).toBe(false)
    expect(empty.text()).not.toContain('Receipt No.')
    expect(empty.find('.see-receipt-card__amount').text()).toBe('¥0.00')
  })

  it('ignores invalid items', () => {
    const wrapper = mount(SeeReceiptCard, {
      props: {
        ...base,
        items: [items[0], null, 'x', { label: '', value: '' }, { label: '数量', value: 2 }, {}] as any
      }
    })
    expect(wrapper.findAll('.see-receipt-card__item')).toHaveLength(2)
    expect((wrapper.vm as any).itemCount).toBe(2)
    expect(wrapper.text()).toContain('数量')
    const notArray = mount(SeeReceiptCard, { props: { ...base, items: 'bad' as any } })
    expect(notArray.find('.see-receipt-card__items').exists()).toBe(false)
    expect((notArray.vm as any).itemCount).toBe(0)
  })

  it('formats amount with decimals clamping and non-finite fallback', () => {
    const amount = (props: Record<string, any>) =>
      mount(SeeReceiptCard, { props: { ...base, ...props } })
        .find('.see-receipt-card__amount')
        .text()
    expect(amount({ amount: 8.456, decimals: 1 })).toBe('¥8.5')
    expect(amount({ amount: 8.456, decimals: 0 })).toBe('¥8')
    expect(amount({ amount: 8.456, decimals: 9 })).toBe('¥8.4560')
    expect(amount({ amount: 8.456, decimals: -1 })).toBe('¥8')
    expect(amount({ amount: 8.456, decimals: Number.NaN })).toBe('¥8.46')
    expect(amount({ amount: -3 })).toBe('¥0.00')
    expect(amount({ amount: Number.NaN })).toBe('¥0.00')
    expect(amount({ amount: Number.POSITIVE_INFINITY })).toBe('¥0.00')
    expect(amount({ amount: '6.5', currency: '$' })).toBe('$6.50')
  })

  it('action button emits status without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeReceiptCard, { props: base })
    await wrapper.find('.see-receipt-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['issued']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const pending = mount(SeeReceiptCard, { props: { ...base, status: 'pending' } })
    await pending.find('.see-receipt-card__button').trigger('tap')
    expect(pending.emitted('onAction')).toEqual([['pending']])
  })

  it('void blocks action; unknown status falls back', async () => {
    const statuses = ['pending', 'issued', 'void'] as const
    const texts = statuses.map((status) => {
      const wrapper = mount(SeeReceiptCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-receipt-card--' + status)
      return wrapper.find('.see-receipt-card__status').text()
    })
    expect(new Set(texts).size).toBe(3)
    const voided = mount(SeeReceiptCard, { props: { ...base, status: 'void' } })
    expect(voided.find('.see-receipt-card__button').classes()).toContain('see-receipt-card__button--disabled')
    expect(voided.find('.see-receipt-card__button').attributes('aria-disabled')).toBe('true')
    await voided.find('.see-receipt-card__button').trigger('tap')
    expect(voided.emitted('onAction')).toBeUndefined()
    await voided.trigger('tap')
    expect(voided.emitted('onClick')).toHaveLength(1)
    const unknown = mount(SeeReceiptCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-receipt-card--issued')
    expect((unknown.vm as any).status).toBe('issued')
    const custom = mount(SeeReceiptCard, { props: { ...base, buttonText: '下载' } })
    expect(custom.find('.see-receipt-card__button-text').text()).toBe('下载')
  })

  it('hidden button and disabled block actions', async () => {
    const hidden = mount(SeeReceiptCard, { props: { ...base, isShowButton: false } })
    expect(hidden.find('.see-receipt-card__button').exists()).toBe(false)
    const wrapper = mount(SeeReceiptCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-receipt-card--disabled')
    await wrapper.find('.see-receipt-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const aria = mount(SeeReceiptCard, { props: { ...base, ariaLabel: '我的小票' } })
    expect(aria.attributes('aria-label')).toBe('我的小票')
    const auto = mount(SeeReceiptCard, { props: base })
    expect(auto.attributes('aria-label')).toContain('See 咖啡')
    expect(auto.attributes('aria-label')).toContain('R20261225001')
  })
})
