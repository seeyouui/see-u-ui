import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeApprovalCard from '../../uni_modules/see-u-ui/components/see-approval-card/see-approval-card.vue'

const base = {
  title: '差旅费报销',
  approvalNo: 'SP202612250001',
  applicant: '张三',
  applyTime: '2026-12-25 10:00',
  amount: 1280.5,
  reason: '上海出差交通与住宿费用',
  status: 'pending' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeApprovalCard', () => {
  it('renders title, approval no, applicant, time, amount and reason', () => {
    const wrapper = mount(SeeApprovalCard, { props: base })
    expect(wrapper.find('.see-approval-card__title').text()).toBe('差旅费报销')
    expect(wrapper.find('.see-approval-card__no').text()).toBe('Approval No. SP202612250001')
    const meta = wrapper.findAll('.see-approval-card__meta-text').map((n) => n.text())
    expect(meta).toEqual(['张三', '2026-12-25 10:00'])
    expect(wrapper.find('.see-approval-card__amount').text()).toBe('¥1280.50')
    expect(wrapper.find('.see-approval-card__reason').text()).toBe('Reason：上海出差交通与住宿费用')
    expect(wrapper.classes()).toContain('see-approval-card--pending')
    expect(wrapper.find('.see-approval-card__status').text()).toBe('Pending')
    const buttons = wrapper.findAll('.see-approval-card__button-text').map((n) => n.text())
    expect(buttons).toEqual(['Reject', 'Approve'])
    const vm = wrapper.vm as any
    expect(vm.status).toBe('pending')
    expect(vm.amount).toBe(1280.5)
  })

  it('hides optional fields', () => {
    const wrapper = mount(SeeApprovalCard, { props: { title: '请假申请' } })
    expect(wrapper.find('.see-approval-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-approval-card__meta').exists()).toBe(false)
    expect(wrapper.find('.see-approval-card__reason').exists()).toBe(false)
    const amountOnly = mount(SeeApprovalCard, { props: { title: '付款申请', amount: 10 } })
    expect(amountOnly.find('.see-approval-card__meta').exists()).toBe(true)
    expect(amountOnly.findAll('.see-approval-card__meta-text')).toHaveLength(0)
    const noCurrency = mount(SeeApprovalCard, { props: { ...base, currency: '' } })
    expect(noCurrency.find('.see-approval-card__amount').text()).toBe('1280.50')
  })

  it('normalizes amount and decimals', () => {
    const amount = (props: Record<string, any>) =>
      mount(SeeApprovalCard, { props: { ...base, ...props } })
        .find('.see-approval-card__amount')
        .text()
    expect(amount({ amount: '12.345' })).toBe('¥12.35')
    expect(amount({ amount: 5600.5, decimals: 1 })).toBe('¥5600.5')
    expect(amount({ decimals: 0 })).toBe('¥1281')
    expect(amount({ decimals: 9 })).toBe('¥1280.5000')
    expect(amount({ decimals: -2 })).toBe('¥1281')
    expect(amount({ decimals: 3.9 })).toBe('¥1280.500')
    expect(amount({ decimals: Number.NaN })).toBe('¥1280.50')
    expect(amount({ decimals: '1' })).toBe('¥1280.5')
    const vm = (props: Record<string, any>) => mount(SeeApprovalCard, { props: { ...base, ...props } }).vm as any
    expect(vm({ amount: -5 }).amount).toBe(0)
    expect(vm({ amount: Number.NaN }).amount).toBe(0)
    expect(vm({ amount: Number.POSITIVE_INFINITY }).amount).toBe(0)
    expect(vm({ amount: 'abc' }).amount).toBe(0)
    expect(vm({ amount: '99.9' }).amount).toBe(99.9)
    const hidden = mount(SeeApprovalCard, { props: { ...base, amount: -1 } })
    expect(hidden.find('.see-approval-card__amount').exists()).toBe(false)
  })

  it('copies approval no and emits onCopy on success only', async () => {
    const wrapper = mount(SeeApprovalCard, { props: base })
    await wrapper.find('.see-approval-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('SP202612250001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['SP202612250001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeApprovalCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-approval-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeApprovalCard, { props: { ...base, copyText: '复制单号' } })
    expect(custom.find('.see-approval-card__copy-text').text()).toBe('复制单号')
  })

  it('approve and reject emit without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeApprovalCard, { props: base })
    const buttons = wrapper.findAll('.see-approval-card__button')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onApprove')).toEqual([[]])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onReject')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.approve()
    vm.reject()
    expect(wrapper.emitted('onApprove')).toHaveLength(2)
    expect(wrapper.emitted('onReject')).toHaveLength(2)
    const custom = mount(SeeApprovalCard, { props: { ...base, approveText: '通过', rejectText: '退回' } })
    expect(custom.findAll('.see-approval-card__button-text').map((n) => n.text())).toEqual(['退回', '通过'])
  })

  it('non-pending statuses show detail button with status', async () => {
    const statuses = ['approved', 'rejected', 'withdrawn'] as const
    const labels = ['Approved', 'Rejected', 'Withdrawn']
    for (const [i, status] of statuses.entries()) {
      const w = mount(SeeApprovalCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-approval-card--' + status)
      expect(w.find('.see-approval-card__status').text()).toBe(labels[i])
      const buttons = w.findAll('.see-approval-card__button')
      expect(buttons).toHaveLength(1)
      expect(buttons[0].find('.see-approval-card__button-text').text()).toBe('View details')
      await buttons[0].trigger('tap')
      expect(w.emitted('onDetail')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      ;(w.vm as any).approve()
      ;(w.vm as any).reject()
      expect(w.emitted('onApprove')).toBeUndefined()
      expect(w.emitted('onReject')).toBeUndefined()
    }
    const custom = mount(SeeApprovalCard, { props: { ...base, status: 'approved', detailText: '审批记录' } })
    expect(custom.find('.see-approval-card__button-text').text()).toBe('审批记录')
  })

  it('unknown status falls back; hidden actions, disabled and aria label', async () => {
    const unknown = mount(SeeApprovalCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-approval-card--pending')
    expect((unknown.vm as any).status).toBe('pending')
    const hidden = mount(SeeApprovalCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-approval-card__footer').exists()).toBe(false)
    const wrapper = mount(SeeApprovalCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-approval-card--disabled')
    expect(wrapper.find('.see-approval-card__copy').exists()).toBe(false)
    const buttons = wrapper.findAll('.see-approval-card__button')
    expect(buttons[0].attributes('aria-disabled')).toBe('true')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onReject')).toBeUndefined()
    expect(wrapper.emitted('onApprove')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).approve()
    ;(wrapper.vm as any).reject()
    ;(wrapper.vm as any).copy()
    expect(wrapper.emitted('onApprove')).toBeUndefined()
    expect(wrapper.emitted('onReject')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    const disabledApproved = mount(SeeApprovalCard, { props: { ...base, status: 'approved', isDisabled: true } })
    await disabledApproved.find('.see-approval-card__button').trigger('tap')
    expect(disabledApproved.emitted('onDetail')).toBeUndefined()
    const aria = mount(SeeApprovalCard, { props: { ...base, ariaLabel: '我的审批' } })
    expect(aria.attributes('aria-label')).toBe('我的审批')
    const auto = mount(SeeApprovalCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Approval 差旅费报销 SP202612250001 Pending')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-approval-card__button').attributes('role')).toBe('button')
  })
})
