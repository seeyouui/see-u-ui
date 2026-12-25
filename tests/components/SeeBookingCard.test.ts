import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeBookingCard from '../../uni_modules/see-u-ui/components/see-booking-card/see-booking-card.vue'

const base = {
  title: '精致洗剪吹',
  subtitle: '静安旗舰店',
  dateText: '2026-12-26',
  timeText: '14:00-15:00',
  location: '南京西路 100 号',
  contact: '张三',
  people: 2,
  bookingNo: 'BK001',
  status: 'confirmed' as const
}

describe('SeeBookingCard', () => {
  it('renders title, rows, people and status', () => {
    const wrapper = mount(SeeBookingCard, { props: base })
    expect(wrapper.find('.see-booking-card__title').text()).toBe('精致洗剪吹')
    expect(wrapper.find('.see-booking-card__subtitle').text()).toBe('静安旗舰店')
    expect(wrapper.find('.see-booking-card__value--strong').text()).toBe('2026-12-26 14:00-15:00')
    const values = wrapper.findAll('.see-booking-card__value').map((v) => v.text())
    expect(values).toContain('南京西路 100 号')
    expect(values).toContain('张三')
    expect(values.some((v) => v.includes('2'))).toBe(true)
    expect(values).toContain('BK001')
    expect(wrapper.classes()).toContain('see-booking-card--confirmed')
    expect((wrapper.vm as any).status).toBe('confirmed')
    expect((wrapper.vm as any).canCancel).toBe(true)
    const minimal = mount(SeeBookingCard, { props: { title: '只有标题' } })
    expect(minimal.findAll('.see-booking-card__row')).toHaveLength(0)
    expect(minimal.classes()).toContain('see-booking-card--pending')
  })

  it('hides people when zero, negative or non-finite; floors decimals', () => {
    for (const people of [0, -2, Number.NaN, Number.POSITIVE_INFINITY]) {
      const wrapper = mount(SeeBookingCard, { props: { ...base, people } })
      expect(wrapper.findAll('.see-booking-card__row')).toHaveLength(4)
    }
    const frac = mount(SeeBookingCard, { props: { ...base, people: 2.8 } })
    const peopleRow = frac.findAll('.see-booking-card__value').map((v) => v.text())
    expect(peopleRow.some((v) => v.startsWith('2 '))).toBe(true)
    const half = mount(SeeBookingCard, { props: { ...base, people: 0.5 } })
    expect(half.findAll('.see-booking-card__row')).toHaveLength(4)
  })

  it('cancel and detail buttons emit without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeBookingCard, { props: base })
    await wrapper.find('.see-booking-card__button--plain').trigger('tap')
    expect(wrapper.emitted('onCancel')).toHaveLength(1)
    await wrapper.findAll('.see-booking-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('completed and cancelled hide cancel; pending allows cancel; unknown status falls back', async () => {
    const pending = mount(SeeBookingCard, { props: { ...base, status: 'pending' } })
    expect(pending.find('.see-booking-card__button--plain').exists()).toBe(true)
    for (const status of ['completed', 'cancelled'] as const) {
      const wrapper = mount(SeeBookingCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-booking-card--' + status)
      expect(wrapper.find('.see-booking-card__button--plain').exists()).toBe(false)
      expect((wrapper.vm as any).canCancel).toBe(false)
      expect(wrapper.find('.see-booking-card__button').exists()).toBe(true)
    }
    const unknown = mount(SeeBookingCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-booking-card--pending')
    expect((unknown.vm as any).status).toBe('pending')
    const custom = mount(SeeBookingCard, { props: { ...base, statusText: '已到店', cancelText: '改期', detailText: '详情' } })
    expect(custom.find('.see-booking-card__status').text()).toBe('已到店')
    expect((custom.vm as any).statusText).toBe('已到店')
    expect(custom.find('.see-booking-card__button-text--plain').text()).toBe('改期')
  })

  it('visibility props and disabled hide actions and block clicks', async () => {
    const noCancel = mount(SeeBookingCard, { props: { ...base, isShowCancel: false } })
    expect(noCancel.find('.see-booking-card__button--plain').exists()).toBe(false)
    const noDetail = mount(SeeBookingCard, { props: { ...base, isShowDetail: false } })
    expect(noDetail.findAll('.see-booking-card__button')).toHaveLength(1)
    const none = mount(SeeBookingCard, { props: { ...base, isShowDetail: false, isShowCancel: false } })
    expect(none.find('.see-booking-card__footer').exists()).toBe(false)
    const wrapper = mount(SeeBookingCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-booking-card--disabled')
    expect(wrapper.find('.see-booking-card__footer').exists()).toBe(false)
    expect((wrapper.vm as any).canCancel).toBe(false)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const aria = mount(SeeBookingCard, { props: { ...base, ariaLabel: '我的预约' } })
    expect(aria.attributes('aria-label')).toBe('我的预约')
    const auto = mount(SeeBookingCard, { props: base })
    expect(auto.attributes('aria-label')).toContain('精致洗剪吹')
    expect(auto.attributes('aria-label')).toContain('2026-12-26')
  })
})
