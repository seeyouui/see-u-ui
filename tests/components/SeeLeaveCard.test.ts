import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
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

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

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
    const wrapper = mount(SeeLeaveCard, { props: base })
    await wrapper.find('.see-leave-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('QJ202612250001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['QJ202612250001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeLeaveCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-leave-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeLeaveCard, { props: { ...base, copyText: '复制单号' } })
    expect(custom.find('.see-leave-card__copy-text').text()).toBe('复制单号')
  })

  it('pending applicant withdraw emits without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeLeaveCard, { props: base })
    await wrapper.find('.see-leave-card__button').trigger('tap')
    expect(wrapper.emitted('onWithdraw')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.withdraw()
    expect(wrapper.emitted('onWithdraw')).toHaveLength(2)
    vm.approve()
    vm.reject()
    expect(wrapper.emitted('onApprove')).toBeUndefined()
    expect(wrapper.emitted('onReject')).toBeUndefined()
    const custom = mount(SeeLeaveCard, { props: { ...base, withdrawText: '取消申请' } })
    expect(custom.find('.see-leave-card__button-text').text()).toBe('取消申请')
  })

  it('pending approver shows reject and approve buttons', async () => {
    const wrapper = mount(SeeLeaveCard, { props: { ...base, isApprover: true } })
    const buttons = wrapper.findAll('.see-leave-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Reject', 'Approve'])
    await buttons[1].trigger('tap')
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onApprove')).toEqual([[]])
    expect(wrapper.emitted('onReject')).toEqual([[]])
    expect(wrapper.emitted('onWithdraw')).toBeUndefined()
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.approve()
    vm.reject()
    vm.withdraw()
    expect(wrapper.emitted('onApprove')).toHaveLength(2)
    expect(wrapper.emitted('onReject')).toHaveLength(2)
    expect(wrapper.emitted('onWithdraw')).toBeUndefined()
    const custom = mount(SeeLeaveCard, { props: { ...base, isApprover: true, approveText: '通过', rejectText: '退回' } })
    expect(custom.findAll('.see-leave-card__button-text').map((n) => n.text())).toEqual(['退回', '通过'])
  })

  it('non-pending statuses show detail button with status', async () => {
    const statuses = ['approved', 'rejected', 'canceled'] as const
    const labels = ['Approved', 'Rejected', 'Canceled']
    for (const approver of [false, true]) {
      for (const [i, status] of statuses.entries()) {
        const w = mount(SeeLeaveCard, { props: { ...base, status, isApprover: approver } })
        expect(w.classes()).toContain('see-leave-card--' + status)
        expect(w.find('.see-leave-card__status').text()).toBe(labels[i])
        const buttons = w.findAll('.see-leave-card__button')
        expect(buttons).toHaveLength(1)
        expect(buttons[0].find('.see-leave-card__button-text').text()).toBe('View details')
        await buttons[0].trigger('tap')
        expect(w.emitted('onDetail')).toEqual([[status]])
        expect(w.emitted('onClick')).toBeUndefined()
        const vm = w.vm as any
        vm.withdraw()
        vm.approve()
        vm.reject()
        expect(w.emitted('onWithdraw')).toBeUndefined()
        expect(w.emitted('onApprove')).toBeUndefined()
        expect(w.emitted('onReject')).toBeUndefined()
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
    const wrapper = mount(SeeLeaveCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-leave-card--disabled')
    expect(wrapper.find('.see-leave-card__copy').exists()).toBe(false)
    const button = wrapper.find('.see-leave-card__button')
    expect(button.attributes('aria-disabled')).toBe('true')
    await button.trigger('tap')
    expect(wrapper.emitted('onWithdraw')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).withdraw()
    ;(wrapper.vm as any).copy()
    expect(wrapper.emitted('onWithdraw')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    const disabledApprover = mount(SeeLeaveCard, { props: { ...base, isApprover: true, isDisabled: true } })
    const ab = disabledApprover.findAll('.see-leave-card__button')
    await ab[0].trigger('tap')
    await ab[1].trigger('tap')
    expect(disabledApprover.emitted('onReject')).toBeUndefined()
    expect(disabledApprover.emitted('onApprove')).toBeUndefined()
    const disabledApproved = mount(SeeLeaveCard, { props: { ...base, status: 'approved', isDisabled: true } })
    await disabledApproved.find('.see-leave-card__button').trigger('tap')
    expect(disabledApproved.emitted('onDetail')).toBeUndefined()
    const aria = mount(SeeLeaveCard, { props: { ...base, ariaLabel: '我的请假' } })
    expect(aria.attributes('aria-label')).toBe('我的请假')
    const auto = mount(SeeLeaveCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Leave 年假 QJ202612250001 Pending')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-leave-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-leave-card__copy').attributes('role')).toBe('button')
  })
})
