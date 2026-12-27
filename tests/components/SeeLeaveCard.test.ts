import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { setupApplicationChecks } from './cardChecks'
import SeeLeaveCard from '../../uni_modules/see-u-ui/components/see-leave-card/see-leave-card.vue'

const base = {
  title: '年假',
  leaveNo: 'QJ202612250001',
  applicant: '张三',
  startTime: '2026-12-28 09:00',
  endTime: '2026-12-29 18:00',
  duration: '2 天',
  reason: '回老家探亲',
  status: 'pending' as const
}

const checks = setupApplicationChecks('see-leave-card', (props) => mount(SeeLeaveCard, { props: { ...base, ...props } }))

describe('SeeLeaveCard', () => {
  it('renders title, leave no, applicant, start/end time, duration and reason', () => {
    const wrapper = mount(SeeLeaveCard, { props: base })
    expect(wrapper.find('.see-leave-card__title').text()).toBe('年假')
    expect(wrapper.find('.see-leave-card__no').text()).toBe('Leave No. QJ202612250001')
    expect(wrapper.find('.see-leave-card__meta-text').text()).toBe('张三')
    expect(wrapper.findAll('.see-leave-card__time-text').map((n) => n.text())).toEqual(['2026-12-28 09:00', '2026-12-29 18:00'])
    expect(wrapper.find('.see-leave-card__duration-text').text()).toBe('2 天')
    expect(wrapper.find('.see-leave-card__reason').text()).toBe('Reason：回老家探亲')
    expect(wrapper.classes()).toContain('see-leave-card--pending')
    expect(wrapper.find('.see-leave-card__status').text()).toBe('Pending')
    expect(wrapper.findAll('.see-leave-card__button-text').map((n) => n.text())).toEqual(['Withdraw'])
    expect((wrapper.vm as any).status).toBe('pending')
  })

  it('hides optional fields and shows placeholder for missing time', () => {
    const wrapper = mount(SeeLeaveCard, { props: { title: '事假' } })
    expect(wrapper.find('.see-leave-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-leave-card__applicant').exists()).toBe(false)
    expect(wrapper.find('.see-leave-card__time').exists()).toBe(false)
    expect(wrapper.find('.see-leave-card__reason').exists()).toBe(false)
    const durationOnly = mount(SeeLeaveCard, { props: { title: '婚假', duration: '3 days' } })
    expect(durationOnly.find('.see-leave-card__time').exists()).toBe(true)
    expect(durationOnly.findAll('.see-leave-card__time-text').map((n) => n.text())).toEqual(['-', '-'])
    const startOnly = mount(SeeLeaveCard, { props: { title: '病假', startTime: '2026-12-25 09:00' } })
    expect(startOnly.findAll('.see-leave-card__time-text').map((n) => n.text())).toEqual(['2026-12-25 09:00', '-'])
  })

  it('copies leave no and emits onCopy on success only', async () => {
    await checks.expectCopy('QJ202612250001', '复制单号')
  })

  it('pending applicant withdraw emits without onClick; card tap emits onClick', async () => {
    await checks.expectApplicant('取消申请')
  })

  it('pending approver shows reject and approve buttons', async () => {
    await checks.expectApprover('退回', '通过')
  })

  it('non-pending statuses show detail button with status', async () => {
    const statuses = ['approved', 'rejected', 'canceled'] as const
    const labels = ['Approved', 'Rejected', 'Canceled']
    for (const approver of [false, true]) {
      for (const [i, status] of statuses.entries()) {
        const w = mount(SeeLeaveCard, { props: { ...base, status, isApprover: approver } })
        await checks.expectDetail(w, status, labels[i])
      }
    }
    const custom = mount(SeeLeaveCard, { props: { ...base, status: 'approved', detailText: '审批记录' } })
    expect(custom.find('.see-leave-card__button-text').text()).toBe('审批记录')
  })

  it('unknown status falls back; hidden actions, disabled and aria label', async () => {
    const unknown = mount(SeeLeaveCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-leave-card--pending')
    expect((unknown.vm as any).status).toBe('pending')
    const hidden = mount(SeeLeaveCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-leave-card__footer').exists()).toBe(false)
    await checks.expectDisabled()
    const disabledApproved = mount(SeeLeaveCard, { props: { ...base, status: 'approved', isDisabled: true } })
    await disabledApproved.find('.see-leave-card__button').trigger('tap')
    expect(disabledApproved.emitted('onDetail')).toBeUndefined()
    checks.expectAria('我的请假', 'Leave 年假 QJ202612250001 Pending')
  })
})
