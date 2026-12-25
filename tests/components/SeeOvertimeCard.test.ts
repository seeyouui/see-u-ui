import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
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

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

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
    const wrapper = mount(SeeOvertimeCard, { props: base })
    await wrapper.find('.see-overtime-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('JB202612250001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['JB202612250001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeOvertimeCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-overtime-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeOvertimeCard, { props: { ...base, copyText: '复制单号' } })
    expect(custom.find('.see-overtime-card__copy-text').text()).toBe('复制单号')
  })

  it('pending applicant sees withdraw; card tap emits onClick', async () => {
    const wrapper = mount(SeeOvertimeCard, { props: base })
    const buttons = wrapper.findAll('.see-overtime-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Withdraw'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onWithdraw')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.withdraw()
    vm.approve()
    vm.reject()
    expect(wrapper.emitted('onWithdraw')).toHaveLength(2)
    expect(wrapper.emitted('onApprove')).toBeUndefined()
    expect(wrapper.emitted('onReject')).toBeUndefined()
    const custom = mount(SeeOvertimeCard, { props: { ...base, withdrawText: '撤回申请' } })
    expect(custom.find('.see-overtime-card__button-text').text()).toBe('撤回申请')
  })

  it('pending approver sees reject and approve buttons', async () => {
    const wrapper = mount(SeeOvertimeCard, { props: { ...base, isApprover: true } })
    const buttons = wrapper.findAll('.see-overtime-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Reject', 'Approve'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onReject')).toHaveLength(1)
    expect(wrapper.emitted('onApprove')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.reject()
    vm.approve()
    vm.withdraw()
    expect(wrapper.emitted('onReject')).toHaveLength(2)
    expect(wrapper.emitted('onApprove')).toHaveLength(2)
    expect(wrapper.emitted('onWithdraw')).toBeUndefined()
    const custom = mount(SeeOvertimeCard, { props: { ...base, isApprover: true, rejectText: '不同意', approveText: '通过' } })
    expect(custom.findAll('.see-overtime-card__button-text').map((n) => n.text())).toEqual(['不同意', '通过'])
  })

  it('approved, rejected and canceled show detail button with status', async () => {
    const statuses = ['approved', 'rejected', 'canceled'] as const
    const labels = ['Approved', 'Rejected', 'Canceled']
    for (const [i, status] of statuses.entries()) {
      for (const isApprover of [false, true]) {
        const w = mount(SeeOvertimeCard, { props: { ...base, status, isApprover } })
        expect(w.classes()).toContain('see-overtime-card--' + status)
        expect(w.find('.see-overtime-card__status').text()).toBe(labels[i])
        const buttons = w.findAll('.see-overtime-card__button')
        expect(buttons.map((b) => b.text())).toEqual(['View details'])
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
    const custom = mount(SeeOvertimeCard, { props: { ...base, status: 'approved', detailText: '详情' } })
    expect(custom.find('.see-overtime-card__button-text').text()).toBe('详情')
    const hidden = mount(SeeOvertimeCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-overtime-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    const wrapper = mount(SeeOvertimeCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-overtime-card--disabled')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.find('.see-overtime-card__button').trigger('tap')
    const vm = wrapper.vm as any
    vm.withdraw()
    vm.copy()
    expect(wrapper.emitted('onWithdraw')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    expect(wrapper.find('.see-overtime-card__copy').exists()).toBe(false)
    const approver = mount(SeeOvertimeCard, { props: { ...base, isApprover: true, isDisabled: true } })
    const buttons = approver.findAll('.see-overtime-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    ;(approver.vm as any).approve()
    ;(approver.vm as any).reject()
    expect(approver.emitted('onApprove')).toBeUndefined()
    expect(approver.emitted('onReject')).toBeUndefined()
    const done = mount(SeeOvertimeCard, { props: { ...base, status: 'approved', isDisabled: true } })
    await done.find('.see-overtime-card__button').trigger('tap')
    expect(done.emitted('onDetail')).toBeUndefined()
    const aria = mount(SeeOvertimeCard, { props: { ...base, ariaLabel: '我的加班' } })
    expect(aria.attributes('aria-label')).toBe('我的加班')
    const auto = mount(SeeOvertimeCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Overtime 周末加班 JB202612250001 Pending')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-overtime-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-overtime-card__copy').attributes('role')).toBe('button')
  })
})
