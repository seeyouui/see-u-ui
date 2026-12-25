import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTrainCard from '../../uni_modules/see-u-ui/components/see-train-card/see-train-card.vue'

const base = {
  trainNo: 'G1234',
  trainType: '高铁',
  dateText: '12-25 周五',
  departTime: '08:00',
  arriveTime: '12:28',
  fromStation: '上海虹桥',
  toStation: '北京南',
  durationText: '4时28分',
  gate: 'A12',
  carriage: '05',
  seat: '12A',
  seatClass: '二等座',
  passenger: '张三',
  price: 553
}

describe('SeeTrainCard', () => {
  it('renders train info, route, meta and price', () => {
    const wrapper = mount(SeeTrainCard, { props: base })
    expect(wrapper.find('.see-train-card__train-no').text()).toBe('G1234')
    expect(wrapper.find('.see-train-card__train-type').text()).toBe('高铁')
    expect(wrapper.find('.see-train-card__date-text').text()).toBe('12-25 周五')
    const times = wrapper.findAll('.see-train-card__time').map((n) => n.text())
    expect(times).toEqual(['08:00', '12:28'])
    const stations = wrapper.findAll('.see-train-card__station').map((n) => n.text())
    expect(stations).toEqual(['上海虹桥', '北京南'])
    expect(wrapper.find('.see-train-card__duration').text()).toBe('4时28分')
    const values = wrapper.findAll('.see-train-card__value').map((n) => n.text())
    expect(values).toEqual(['A12', '05', '12A', '二等座', '张三'])
    expect(wrapper.find('.see-train-card__amount').text()).toBe('¥553.00')
    expect(wrapper.find('.see-train-card__day-offset').exists()).toBe(false)
    expect(wrapper.classes()).toContain('see-train-card--ticketed')
    expect(wrapper.find('.see-train-card__status').text()).toBe('Ticketed')
    expect(wrapper.find('.see-train-card__button-text').text()).toBe('View ticket')
    const vm = wrapper.vm as any
    expect(vm.status).toBe('ticketed')
    expect(vm.price).toBe('553.00')
  })

  it('hides optional fields and shows day offset', () => {
    const wrapper = mount(SeeTrainCard, { props: { trainNo: 'K1', departTime: '20:00', arriveTime: '06:10' } })
    expect(wrapper.find('.see-train-card__train-type').exists()).toBe(false)
    expect(wrapper.find('.see-train-card__date').exists()).toBe(false)
    expect(wrapper.find('.see-train-card__duration').exists()).toBe(false)
    expect(wrapper.find('.see-train-card__meta').exists()).toBe(false)
    const offset = mount(SeeTrainCard, { props: { ...base, dayOffset: '+1', seat: '', gate: '' } })
    expect(offset.find('.see-train-card__day-offset').text()).toBe('+1')
    expect(offset.findAll('.see-train-card__value').map((n) => n.text())).toEqual(['05', '二等座', '张三'])
  })

  it('normalizes price and decimals', () => {
    const amount = (props: Record<string, any>) =>
      mount(SeeTrainCard, { props: { ...base, ...props } })
        .find('.see-train-card__amount')
        .text()
    expect(amount({ price: 8.456, decimals: 1 })).toBe('¥8.5')
    expect(amount({ price: 8.456, decimals: 9 })).toBe('¥8.4560')
    expect(amount({ price: 8.456, decimals: -1 })).toBe('¥8')
    expect(amount({ price: 8.456, decimals: 2.9 })).toBe('¥8.46')
    expect(amount({ price: 8.456, decimals: Number.NaN })).toBe('¥8.46')
    expect(amount({ price: -3 })).toBe('¥0.00')
    expect(amount({ price: Number.NaN })).toBe('¥0.00')
    expect(amount({ price: Number.POSITIVE_INFINITY })).toBe('¥0.00')
    expect(amount({ price: '117.5', currency: '$' })).toBe('$117.50')
    expect((mount(SeeTrainCard, { props: { ...base, price: -1 } }).vm as any).price).toBe('0.00')
  })

  it('action button emits status without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeTrainCard, { props: base })
    await wrapper.find('.see-train-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['ticketed']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const pending = mount(SeeTrainCard, { props: { ...base, status: 'pending' } })
    expect(pending.find('.see-train-card__button-text').text()).toBe('Pay')
    await pending.find('.see-train-card__button').trigger('tap')
    expect(pending.emitted('onAction')).toEqual([['pending']])
    const departed = mount(SeeTrainCard, { props: { ...base, status: 'departed' } })
    expect(departed.find('.see-train-card__button-text').text()).toBe('View details')
    const arrived = mount(SeeTrainCard, { props: { ...base, status: 'arrived' } })
    expect(arrived.find('.see-train-card__button-text').text()).toBe('Book again')
    await arrived.find('.see-train-card__button').trigger('tap')
    expect(arrived.emitted('onAction')).toEqual([['arrived']])
  })

  it('refunded blocks action; unknown status falls back', async () => {
    const statuses = ['pending', 'ticketed', 'departed', 'arrived', 'refunded'] as const
    const texts = statuses.map((status) => {
      const wrapper = mount(SeeTrainCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-train-card--' + status)
      return wrapper.find('.see-train-card__status').text()
    })
    expect(new Set(texts).size).toBe(5)
    const refunded = mount(SeeTrainCard, { props: { ...base, status: 'refunded' } })
    expect(refunded.find('.see-train-card__button').classes()).toContain('see-train-card__button--disabled')
    expect(refunded.find('.see-train-card__button').attributes('aria-disabled')).toBe('true')
    expect(refunded.find('.see-train-card__button-text').text()).toBe('Refunded')
    await refunded.find('.see-train-card__button').trigger('tap')
    expect(refunded.emitted('onAction')).toBeUndefined()
    await refunded.trigger('tap')
    expect(refunded.emitted('onClick')).toHaveLength(1)
    const unknown = mount(SeeTrainCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-train-card--ticketed')
    expect((unknown.vm as any).status).toBe('ticketed')
    const custom = mount(SeeTrainCard, { props: { ...base, buttonText: '改签' } })
    expect(custom.find('.see-train-card__button-text').text()).toBe('改签')
  })

  it('hidden button, disabled state and aria label', async () => {
    const hidden = mount(SeeTrainCard, { props: { ...base, isShowButton: false } })
    expect(hidden.find('.see-train-card__button').exists()).toBe(false)
    const wrapper = mount(SeeTrainCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-train-card--disabled')
    expect(wrapper.find('.see-train-card__button').attributes('aria-disabled')).toBe('true')
    await wrapper.find('.see-train-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const aria = mount(SeeTrainCard, { props: { ...base, ariaLabel: '我的火车票' } })
    expect(aria.attributes('aria-label')).toBe('我的火车票')
    const auto = mount(SeeTrainCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Train ticket G1234 上海虹桥 北京南 Ticketed')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-train-card__button').attributes('role')).toBe('button')
  })
})
