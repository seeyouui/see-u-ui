import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeFlightCard from '../../uni_modules/see-u-ui/components/see-flight-card/see-flight-card.vue'

const base = {
  airline: '东方航空',
  flightNo: 'MU5101',
  dateText: '2026-12-25 周五',
  fromCode: 'SHA',
  fromCity: '上海虹桥',
  toCode: 'PEK',
  toCity: '北京首都',
  departTime: '08:30',
  arriveTime: '10:45',
  durationText: '2h15m',
  cabin: '经济舱'
}

describe('SeeFlightCard', () => {
  it('renders flight info, route and cabin', () => {
    const wrapper = mount(SeeFlightCard, { props: base })
    expect(wrapper.find('.see-flight-card__airline').text()).toBe('东方航空')
    expect(wrapper.find('.see-flight-card__flight-no').text()).toBe('MU5101')
    expect(wrapper.find('.see-flight-card__date-text').text()).toBe('2026-12-25 周五')
    const times = wrapper.findAll('.see-flight-card__time').map((n) => n.text())
    expect(times).toEqual(['08:30', '10:45'])
    expect(wrapper.text()).toContain('SHA')
    expect(wrapper.text()).toContain('北京首都')
    expect(wrapper.find('.see-flight-card__duration').text()).toBe('2h15m')
    expect(wrapper.find('.see-flight-card__stops').text()).toBe('Direct')
    expect(wrapper.find('.see-flight-card__meta').text()).toContain('经济舱')
    expect(wrapper.find('.see-flight-card__day-offset').exists()).toBe(false)
    expect(wrapper.classes()).toContain('see-flight-card--scheduled')
    expect(wrapper.find('.see-flight-card__button-text').text()).toBe('Details')
    const vm = wrapper.vm as any
    expect(vm.status).toBe('scheduled')
    expect(vm.stops).toBe(0)
    expect(vm.dayOffset).toBe(0)
  })

  it('hides optional fields', () => {
    const wrapper = mount(SeeFlightCard, { props: { flightNo: 'CA1', fromCode: 'PEK', toCode: 'SHA' } })
    expect(wrapper.find('.see-flight-card__airline').exists()).toBe(false)
    expect(wrapper.find('.see-flight-card__date').exists()).toBe(false)
    expect(wrapper.find('.see-flight-card__duration').exists()).toBe(false)
    expect(wrapper.find('.see-flight-card__city').exists()).toBe(false)
    expect(wrapper.find('.see-flight-card__meta').exists()).toBe(false)
  })

  it('normalizes stops and day offset', () => {
    const stops = (props: Record<string, any>) =>
      mount(SeeFlightCard, { props: { ...base, ...props } })
        .find('.see-flight-card__stops')
        .text()
    expect(stops({ stops: 1 })).toBe('1 stop(s)')
    expect(stops({ stops: 2.8 })).toBe('2 stop(s)')
    expect(stops({ stops: '3' })).toBe('3 stop(s)')
    expect(stops({ stops: -1 })).toBe('Direct')
    expect(stops({ stops: Number.NaN })).toBe('Direct')
    expect(stops({ stops: Number.POSITIVE_INFINITY })).toBe('Direct')
    const offset = (dayOffset: any) => mount(SeeFlightCard, { props: { ...base, dayOffset } })
    expect(offset(1).find('.see-flight-card__day-offset').text()).toBe('+1')
    expect((offset('2').vm as any).dayOffset).toBe(2)
    expect(offset(1.9).find('.see-flight-card__day-offset').text()).toBe('+1')
    expect(offset(-2).find('.see-flight-card__day-offset').exists()).toBe(false)
    expect(offset(Number.NaN).find('.see-flight-card__day-offset').exists()).toBe(false)
  })

  it('action button emits status without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeFlightCard, { props: base })
    await wrapper.find('.see-flight-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['scheduled']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const boarding = mount(SeeFlightCard, { props: { ...base, status: 'boarding', gate: 'C12', seat: '32A' } })
    expect(boarding.find('.see-flight-card__button-text').text()).toBe('Boarding pass')
    expect(boarding.find('.see-flight-card__meta').text()).toContain('C12')
    expect(boarding.find('.see-flight-card__meta').text()).toContain('32A')
    await boarding.find('.see-flight-card__button').trigger('tap')
    expect(boarding.emitted('onAction')).toEqual([['boarding']])
  })

  it('cancelled blocks action; unknown status falls back', async () => {
    const statuses = ['scheduled', 'boarding', 'departed', 'arrived', 'delayed', 'cancelled'] as const
    const texts = statuses.map((status) => {
      const wrapper = mount(SeeFlightCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-flight-card--' + status)
      return wrapper.find('.see-flight-card__status').text()
    })
    expect(new Set(texts).size).toBe(6)
    const cancelled = mount(SeeFlightCard, { props: { ...base, status: 'cancelled' } })
    expect(cancelled.find('.see-flight-card__button').classes()).toContain('see-flight-card__button--disabled')
    expect(cancelled.find('.see-flight-card__button').attributes('aria-disabled')).toBe('true')
    expect(cancelled.find('.see-flight-card__button-text').text()).toBe('Cancelled')
    await cancelled.find('.see-flight-card__button').trigger('tap')
    expect(cancelled.emitted('onAction')).toBeUndefined()
    await cancelled.trigger('tap')
    expect(cancelled.emitted('onClick')).toHaveLength(1)
    const unknown = mount(SeeFlightCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-flight-card--scheduled')
    expect((unknown.vm as any).status).toBe('scheduled')
    const custom = mount(SeeFlightCard, { props: { ...base, buttonText: '改签' } })
    expect(custom.find('.see-flight-card__button-text').text()).toBe('改签')
  })

  it('hidden button, disabled state and aria label', async () => {
    const hidden = mount(SeeFlightCard, { props: { ...base, isShowButton: false } })
    expect(hidden.find('.see-flight-card__button').exists()).toBe(false)
    const wrapper = mount(SeeFlightCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-flight-card--disabled')
    await wrapper.find('.see-flight-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const aria = mount(SeeFlightCard, { props: { ...base, ariaLabel: '我的航班' } })
    expect(aria.attributes('aria-label')).toBe('我的航班')
    const auto = mount(SeeFlightCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Flight MU5101 SHA PEK 08:30 Scheduled')
  })
})
