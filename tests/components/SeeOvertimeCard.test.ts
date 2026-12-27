import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { setupApplicationChecks } from './cardChecks'
import SeeOvertimeCard from '../../uni_modules/see-u-ui/components/see-overtime-card/see-overtime-card.vue'

const base = {
  title: '周末加班',
  overtimeNo: 'JB202612250001',
  applicant: '张三',
  startTime: '2026-12-26 09:00',
  endTime: '2026-12-26 18:00',
  hours: 8,
  compensation: 'compOff' as const,
  reason: '版本上线支持',
  status: 'pending' as const
}

const checks = setupApplicationChecks('see-overtime-card', (props) => mount(SeeOvertimeCard, { props: { ...base, ...props } }))

describe('SeeOvertimeCard', () => {
  it('renders title, overtime no, applicant, times, hours, compensation and reason', () => {
    const wrapper = mount(SeeOvertimeCard, { props: base })
    expect(wrapper.find('.see-overtime-card__title').text()).toBe('周末加班')
    expect(wrapper.find('.see-overtime-card__no').text()).toBe('Overtime No. JB202612250001')
    expect(wrapper.find('.see-overtime-card__applicant .see-overtime-card__meta-text').text()).toBe('张三')
    expect(wrapper.findAll('.see-overtime-card__time-text').map((n) => n.text())).toEqual(['2026-12-26 09:00', '2026-12-26 18:00'])
    expect(wrapper.find('.see-overtime-card__duration-text').text()).toBe('8 hours')
    expect(wrapper.find('.see-overtime-card__compensation-text').text()).toBe('Comp off')
    expect(wrapper.find('.see-overtime-card__reason').text()).toBe('Reason：版本上线支持')
    expect(wrapper.classes()).toContain('see-overtime-card--pending')
    expect(wrapper.find('.see-overtime-card__status').text()).toBe('Pending')
    expect(wrapper.findAll('.see-overtime-card__button-text').map((n) => n.text())).toEqual(['Withdraw'])
    expect((wrapper.vm as any).status).toBe('pending')
  })

  it('formats hours, resolves compensation and hides optional fields', () => {
    const str = mount(SeeOvertimeCard, { props: { ...base, hours: '3 小时', compensation: 'pay' } })
    expect(str.find('.see-overtime-card__duration-text').text()).toBe('3 小时')
    expect(str.find('.see-overtime-card__compensation-text').text()).toBe('Overtime pay')
    const zero = mount(SeeOvertimeCard, { props: { ...base, hours: 0 } })
    expect(zero.find('.see-overtime-card__duration-text').text()).toBe('0 hours')
    for (const hours of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const bad = mount(SeeOvertimeCard, { props: { title: '加班', hours } })
      expect(bad.find('.see-overtime-card__time').exists()).toBe(false)
    }
    const badComp = mount(SeeOvertimeCard, { props: { ...base, compensation: 'bonus' as any } })
    expect(badComp.find('.see-overtime-card__compensation').exists()).toBe(false)
    const wrapper = mount(SeeOvertimeCard, { props: { title: '加班' } })
    expect(wrapper.find('.see-overtime-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-overtime-card__applicant').exists()).toBe(false)
    expect(wrapper.find('.see-overtime-card__time').exists()).toBe(false)
    expect(wrapper.find('.see-overtime-card__compensation').exists()).toBe(false)
    expect(wrapper.find('.see-overtime-card__reason').exists()).toBe(false)
    const startOnly = mount(SeeOvertimeCard, { props: { title: '加班', startTime: '2026-12-25 19:00' } })
    expect(startOnly.findAll('.see-overtime-card__time-text').map((n) => n.text())).toEqual(['2026-12-25 19:00', '-'])
    const invalid = mount(SeeOvertimeCard, { props: { title: '加班', status: 'unknown' as any } })
    expect(invalid.classes()).toContain('see-overtime-card--pending')
    expect((invalid.vm as any).status).toBe('pending')
  })

  it('copies overtime no and emits onCopy on success only', async () => {
    await checks.expectCopy('JB202612250001', '复制单号')
  })

  it('pending applicant sees withdraw; card tap emits onClick', async () => {
    await checks.expectApplicant('撤回申请')
  })

  it('pending approver sees reject and approve buttons', async () => {
    await checks.expectApprover('不同意', '通过')
  })

  it('approved, rejected and canceled show detail button with status', async () => {
    const statuses = ['approved', 'rejected', 'canceled'] as const
    const labels = ['Approved', 'Rejected', 'Canceled']
    for (const [i, status] of statuses.entries()) {
      for (const isApprover of [false, true]) {
        const w = mount(SeeOvertimeCard, { props: { ...base, status, isApprover } })
        await checks.expectDetail(w, status, labels[i])
      }
    }
    const custom = mount(SeeOvertimeCard, { props: { ...base, status: 'approved', detailText: '详情' } })
    expect(custom.find('.see-overtime-card__button-text').text()).toBe('详情')
    const hidden = mount(SeeOvertimeCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-overtime-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    await checks.expectDisabled()
    const done = mount(SeeOvertimeCard, { props: { ...base, status: 'approved', isDisabled: true } })
    await done.find('.see-overtime-card__button').trigger('tap')
    expect(done.emitted('onDetail')).toBeUndefined()
    checks.expectAria('我的加班', 'Overtime 周末加班 JB202612250001 Pending')
  })
})
