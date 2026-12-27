import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { setupApplicationChecks } from './cardChecks'
import SeeTripCard from '../../uni_modules/see-u-ui/components/see-trip-card/see-trip-card.vue'

const base = {
  title: '上海客户拜访',
  tripNo: 'CC202612250001',
  applicant: '张三',
  departure: '北京',
  destination: '上海',
  startDate: '2026-12-28',
  endDate: '2026-12-30',
  duration: '3 天',
  transport: '高铁',
  budget: '¥3,500.00',
  reason: '拜访重点客户',
  status: 'pending' as const
}

const checks = setupApplicationChecks('see-trip-card', (props) => mount(SeeTripCard, { props: { ...base, ...props } }))

describe('SeeTripCard', () => {
  it('renders title, trip no, applicant, route, dates, duration, transport, budget and reason', () => {
    const wrapper = mount(SeeTripCard, { props: base })
    expect(wrapper.find('.see-trip-card__title').text()).toBe('上海客户拜访')
    expect(wrapper.find('.see-trip-card__no').text()).toBe('Trip No. CC202612250001')
    expect(wrapper.find('.see-trip-card__applicant .see-trip-card__meta-text').text()).toBe('张三')
    expect(wrapper.findAll('.see-trip-card__city-text').map((n) => n.text())).toEqual(['北京', '上海'])
    expect(wrapper.findAll('.see-trip-card__time-text').map((n) => n.text())).toEqual(['2026-12-28', '2026-12-30'])
    expect(wrapper.find('.see-trip-card__duration-text').text()).toBe('3 天')
    expect(wrapper.find('.see-trip-card__transport .see-trip-card__meta-text').text()).toBe('高铁')
    expect(wrapper.find('.see-trip-card__budget-text').text()).toBe('¥3,500.00')
    expect(wrapper.find('.see-trip-card__reason').text()).toBe('Purpose：拜访重点客户')
    expect(wrapper.classes()).toContain('see-trip-card--pending')
    expect(wrapper.find('.see-trip-card__status').text()).toBe('Pending')
    expect(wrapper.findAll('.see-trip-card__button-text').map((n) => n.text())).toEqual(['Withdraw'])
    expect((wrapper.vm as any).status).toBe('pending')
  })

  it('hides optional fields and shows placeholder for missing route or date', () => {
    const wrapper = mount(SeeTripCard, { props: { title: '出差' } })
    expect(wrapper.find('.see-trip-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-trip-card__applicant').exists()).toBe(false)
    expect(wrapper.find('.see-trip-card__route').exists()).toBe(false)
    expect(wrapper.find('.see-trip-card__time').exists()).toBe(false)
    expect(wrapper.find('.see-trip-card__transport').exists()).toBe(false)
    expect(wrapper.find('.see-trip-card__budget').exists()).toBe(false)
    expect(wrapper.find('.see-trip-card__reason').exists()).toBe(false)
    const durationOnly = mount(SeeTripCard, { props: { title: '出差', duration: '2 days' } })
    expect(durationOnly.find('.see-trip-card__time').exists()).toBe(true)
    expect(durationOnly.findAll('.see-trip-card__time-text').map((n) => n.text())).toEqual(['-', '-'])
    const fromOnly = mount(SeeTripCard, { props: { title: '出差', departure: '北京' } })
    expect(fromOnly.findAll('.see-trip-card__city-text').map((n) => n.text())).toEqual(['北京', '-'])
    const toOnly = mount(SeeTripCard, { props: { title: '出差', destination: '上海', endDate: '2026-12-30' } })
    expect(toOnly.findAll('.see-trip-card__city-text').map((n) => n.text())).toEqual(['-', '上海'])
    expect(toOnly.findAll('.see-trip-card__time-text').map((n) => n.text())).toEqual(['-', '2026-12-30'])
  })

  it('copies trip no and emits onCopy on success only', async () => {
    await checks.expectCopy('CC202612250001', '复制单号')
  })

  it('pending applicant withdraw emits without onClick; card tap emits onClick', async () => {
    await checks.expectApplicant('取消申请')
  })

  it('pending approver shows reject and approve buttons', async () => {
    await checks.expectApprover('退回', '通过')
  })

  it('non-pending statuses show detail button with status', async () => {
    const statuses = ['approved', 'rejected', 'ongoing', 'completed', 'canceled'] as const
    const labels = ['Approved', 'Rejected', 'Ongoing', 'Completed', 'Canceled']
    for (const approver of [false, true]) {
      for (const [i, status] of statuses.entries()) {
        const w = mount(SeeTripCard, { props: { ...base, status, isApprover: approver } })
        await checks.expectDetail(w, status, labels[i])
      }
    }
    const custom = mount(SeeTripCard, { props: { ...base, status: 'approved', detailText: '行程详情' } })
    expect(custom.find('.see-trip-card__button-text').text()).toBe('行程详情')
  })

  it('unknown status falls back; hidden actions, disabled and aria label', async () => {
    const unknown = mount(SeeTripCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-trip-card--pending')
    expect((unknown.vm as any).status).toBe('pending')
    const hidden = mount(SeeTripCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-trip-card__footer').exists()).toBe(false)
    await checks.expectDisabled()
    const disabledOngoing = mount(SeeTripCard, { props: { ...base, status: 'ongoing', isDisabled: true } })
    await disabledOngoing.find('.see-trip-card__button').trigger('tap')
    expect(disabledOngoing.emitted('onDetail')).toBeUndefined()
    checks.expectAria('我的出差', 'Business trip 上海客户拜访 CC202612250001 Pending')
  })
})
