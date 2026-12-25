import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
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

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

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
    const wrapper = mount(SeeTripCard, { props: base })
    await wrapper.find('.see-trip-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('CC202612250001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['CC202612250001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeTripCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-trip-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeTripCard, { props: { ...base, copyText: '复制单号' } })
    expect(custom.find('.see-trip-card__copy-text').text()).toBe('复制单号')
  })

  it('pending applicant withdraw emits without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeTripCard, { props: base })
    await wrapper.find('.see-trip-card__button').trigger('tap')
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
    const custom = mount(SeeTripCard, { props: { ...base, withdrawText: '取消申请' } })
    expect(custom.find('.see-trip-card__button-text').text()).toBe('取消申请')
  })

  it('pending approver shows reject and approve buttons', async () => {
    const wrapper = mount(SeeTripCard, { props: { ...base, isApprover: true } })
    const buttons = wrapper.findAll('.see-trip-card__button')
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
    const custom = mount(SeeTripCard, { props: { ...base, isApprover: true, approveText: '通过', rejectText: '退回' } })
    expect(custom.findAll('.see-trip-card__button-text').map((n) => n.text())).toEqual(['退回', '通过'])
  })

  it('non-pending statuses show detail button with status', async () => {
    const statuses = ['approved', 'rejected', 'ongoing', 'completed', 'canceled'] as const
    const labels = ['Approved', 'Rejected', 'Ongoing', 'Completed', 'Canceled']
    for (const approver of [false, true]) {
      for (const [i, status] of statuses.entries()) {
        const w = mount(SeeTripCard, { props: { ...base, status, isApprover: approver } })
        expect(w.classes()).toContain('see-trip-card--' + status)
        expect(w.find('.see-trip-card__status').text()).toBe(labels[i])
        const buttons = w.findAll('.see-trip-card__button')
        expect(buttons).toHaveLength(1)
        expect(buttons[0].find('.see-trip-card__button-text').text()).toBe('View details')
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
    const custom = mount(SeeTripCard, { props: { ...base, status: 'approved', detailText: '行程详情' } })
    expect(custom.find('.see-trip-card__button-text').text()).toBe('行程详情')
  })

  it('unknown status falls back; hidden actions, disabled and aria label', async () => {
    const unknown = mount(SeeTripCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-trip-card--pending')
    expect((unknown.vm as any).status).toBe('pending')
    const hidden = mount(SeeTripCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-trip-card__footer').exists()).toBe(false)
    const wrapper = mount(SeeTripCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-trip-card--disabled')
    expect(wrapper.find('.see-trip-card__copy').exists()).toBe(false)
    const button = wrapper.find('.see-trip-card__button')
    expect(button.attributes('aria-disabled')).toBe('true')
    await button.trigger('tap')
    expect(wrapper.emitted('onWithdraw')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).withdraw()
    ;(wrapper.vm as any).copy()
    expect(wrapper.emitted('onWithdraw')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    const disabledApprover = mount(SeeTripCard, { props: { ...base, isApprover: true, isDisabled: true } })
    const ab = disabledApprover.findAll('.see-trip-card__button')
    await ab[0].trigger('tap')
    await ab[1].trigger('tap')
    expect(disabledApprover.emitted('onReject')).toBeUndefined()
    expect(disabledApprover.emitted('onApprove')).toBeUndefined()
    const disabledOngoing = mount(SeeTripCard, { props: { ...base, status: 'ongoing', isDisabled: true } })
    await disabledOngoing.find('.see-trip-card__button').trigger('tap')
    expect(disabledOngoing.emitted('onDetail')).toBeUndefined()
    const aria = mount(SeeTripCard, { props: { ...base, ariaLabel: '我的出差' } })
    expect(aria.attributes('aria-label')).toBe('我的出差')
    const auto = mount(SeeTripCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Business trip 上海客户拜访 CC202612250001 Pending')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-trip-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-trip-card__copy').attributes('role')).toBe('button')
  })
})
