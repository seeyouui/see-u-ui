import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeVisitorCard from '../../uni_modules/see-u-ui/components/see-visitor-card/see-visitor-card.vue'

const base = {
  visitorName: '张三',
  company: '示例科技有限公司',
  phone: '138****0001',
  visitNo: 'FK202612250001',
  host: '李四',
  visitTime: '2026-12-26 10:00',
  location: '总部大楼 · 东门',
  purpose: '商务洽谈',
  status: 'pending' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeVisitorCard', () => {
  it('renders name, company, phone, visit no, host, visit time, location and purpose', () => {
    const wrapper = mount(SeeVisitorCard, { props: base })
    expect(wrapper.find('.see-visitor-card__name').text()).toBe('张三')
    expect(wrapper.find('.see-visitor-card__company').text()).toBe('示例科技有限公司')
    expect(wrapper.find('.see-visitor-card__phone .see-visitor-card__meta-text').text()).toBe('138****0001')
    expect(wrapper.find('.see-visitor-card__no').text()).toBe('Visit No. FK202612250001')
    expect(wrapper.find('.see-visitor-card__host .see-visitor-card__meta-text').text()).toBe('李四')
    expect(wrapper.find('.see-visitor-card__time .see-visitor-card__meta-text').text()).toBe('2026-12-26 10:00')
    expect(wrapper.find('.see-visitor-card__location .see-visitor-card__meta-text').text()).toBe('总部大楼 · 东门')
    expect(wrapper.find('.see-visitor-card__purpose').text()).toBe('Purpose：商务洽谈')
    expect(wrapper.classes()).toContain('see-visitor-card--pending')
    expect(wrapper.find('.see-visitor-card__status').text()).toBe('Pending')
    expect(wrapper.findAll('.see-visitor-card__button-text').map((n) => n.text())).toEqual(['Cancel'])
    expect((wrapper.vm as any).status).toBe('pending')
  })

  it('hides optional fields when empty', () => {
    const wrapper = mount(SeeVisitorCard, { props: { visitorName: '王五' } })
    expect(wrapper.find('.see-visitor-card__company').exists()).toBe(false)
    expect(wrapper.find('.see-visitor-card__phone').exists()).toBe(false)
    expect(wrapper.find('.see-visitor-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-visitor-card__host').exists()).toBe(false)
    expect(wrapper.find('.see-visitor-card__time').exists()).toBe(false)
    expect(wrapper.find('.see-visitor-card__location').exists()).toBe(false)
    expect(wrapper.find('.see-visitor-card__purpose').exists()).toBe(false)
    const hostOnly = mount(SeeVisitorCard, { props: { visitorName: '王五', host: '赵六' } })
    expect(hostOnly.find('.see-visitor-card__host').exists()).toBe(true)
    expect(hostOnly.find('.see-visitor-card__time').exists()).toBe(false)
  })

  it('copies visit no and emits onCopy on success only', async () => {
    const wrapper = mount(SeeVisitorCard, { props: base })
    await wrapper.find('.see-visitor-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('FK202612250001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['FK202612250001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeVisitorCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-visitor-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeVisitorCard, { props: { ...base, copyText: '复制单号' } })
    expect(custom.find('.see-visitor-card__copy-text').text()).toBe('复制单号')
  })

  it('pending visitor cancel emits without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeVisitorCard, { props: base })
    await wrapper.find('.see-visitor-card__button').trigger('tap')
    expect(wrapper.emitted('onCancel')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.cancel()
    expect(wrapper.emitted('onCancel')).toHaveLength(2)
    vm.approve()
    vm.reject()
    vm.showPass()
    vm.checkIn()
    expect(wrapper.emitted('onApprove')).toBeUndefined()
    expect(wrapper.emitted('onReject')).toBeUndefined()
    expect(wrapper.emitted('onShowPass')).toBeUndefined()
    expect(wrapper.emitted('onCheckIn')).toBeUndefined()
    const custom = mount(SeeVisitorCard, { props: { ...base, cancelText: '取消来访' } })
    expect(custom.find('.see-visitor-card__button-text').text()).toBe('取消来访')
  })

  it('pending approver shows reject and approve buttons', async () => {
    const wrapper = mount(SeeVisitorCard, { props: { ...base, isApprover: true } })
    const buttons = wrapper.findAll('.see-visitor-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Reject', 'Approve'])
    await buttons[1].trigger('tap')
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onApprove')).toEqual([[]])
    expect(wrapper.emitted('onReject')).toEqual([[]])
    expect(wrapper.emitted('onCancel')).toBeUndefined()
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.approve()
    vm.reject()
    vm.cancel()
    expect(wrapper.emitted('onApprove')).toHaveLength(2)
    expect(wrapper.emitted('onReject')).toHaveLength(2)
    expect(wrapper.emitted('onCancel')).toBeUndefined()
    const custom = mount(SeeVisitorCard, { props: { ...base, isApprover: true, approveText: '通过', rejectText: '拒绝' } })
    expect(custom.findAll('.see-visitor-card__button-text').map((n) => n.text())).toEqual(['拒绝', '通过'])
  })

  it('approved shows pass and check-in buttons', async () => {
    for (const approver of [false, true]) {
      const w = mount(SeeVisitorCard, { props: { ...base, status: 'approved', isApprover: approver } })
      expect(w.classes()).toContain('see-visitor-card--approved')
      expect(w.find('.see-visitor-card__status').text()).toBe('Approved')
      const buttons = w.findAll('.see-visitor-card__button')
      expect(buttons.map((b) => b.text())).toEqual(['Show pass', 'Check in'])
      await buttons[0].trigger('tap')
      await buttons[1].trigger('tap')
      expect(w.emitted('onShowPass')).toEqual([[]])
      expect(w.emitted('onCheckIn')).toEqual([[]])
      expect(w.emitted('onClick')).toBeUndefined()
      expect(w.emitted('onDetail')).toBeUndefined()
      const vm = w.vm as any
      vm.showPass()
      vm.checkIn()
      vm.cancel()
      vm.approve()
      expect(w.emitted('onShowPass')).toHaveLength(2)
      expect(w.emitted('onCheckIn')).toHaveLength(2)
      expect(w.emitted('onCancel')).toBeUndefined()
      expect(w.emitted('onApprove')).toBeUndefined()
    }
    const custom = mount(SeeVisitorCard, { props: { ...base, status: 'approved', passText: '查看二维码', checkInText: '到访签到' } })
    expect(custom.findAll('.see-visitor-card__button-text').map((n) => n.text())).toEqual(['查看二维码', '到访签到'])
  })

  it('other statuses show detail button with status', async () => {
    const statuses = ['checkedIn', 'completed', 'rejected', 'expired'] as const
    const labels = ['Checked in', 'Completed', 'Rejected', 'Expired']
    for (const [i, status] of statuses.entries()) {
      const w = mount(SeeVisitorCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-visitor-card--' + status)
      expect(w.find('.see-visitor-card__status').text()).toBe(labels[i])
      const buttons = w.findAll('.see-visitor-card__button')
      expect(buttons).toHaveLength(1)
      expect(buttons[0].find('.see-visitor-card__button-text').text()).toBe('View details')
      await buttons[0].trigger('tap')
      expect(w.emitted('onDetail')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      const vm = w.vm as any
      vm.cancel()
      vm.approve()
      vm.reject()
      vm.showPass()
      vm.checkIn()
      expect(w.emitted('onCancel')).toBeUndefined()
      expect(w.emitted('onApprove')).toBeUndefined()
      expect(w.emitted('onReject')).toBeUndefined()
      expect(w.emitted('onShowPass')).toBeUndefined()
      expect(w.emitted('onCheckIn')).toBeUndefined()
    }
    const custom = mount(SeeVisitorCard, { props: { ...base, status: 'completed', detailText: '来访记录' } })
    expect(custom.find('.see-visitor-card__button-text').text()).toBe('来访记录')
  })

  it('unknown status falls back; hidden actions, disabled and aria label', async () => {
    const unknown = mount(SeeVisitorCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-visitor-card--pending')
    expect((unknown.vm as any).status).toBe('pending')
    const hidden = mount(SeeVisitorCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-visitor-card__footer').exists()).toBe(false)
    const wrapper = mount(SeeVisitorCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-visitor-card--disabled')
    expect(wrapper.find('.see-visitor-card__copy').exists()).toBe(false)
    const button = wrapper.find('.see-visitor-card__button')
    expect(button.attributes('aria-disabled')).toBe('true')
    await button.trigger('tap')
    expect(wrapper.emitted('onCancel')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).cancel()
    ;(wrapper.vm as any).copy()
    expect(wrapper.emitted('onCancel')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    const disabledApprover = mount(SeeVisitorCard, { props: { ...base, isApprover: true, isDisabled: true } })
    const ab = disabledApprover.findAll('.see-visitor-card__button')
    await ab[0].trigger('tap')
    await ab[1].trigger('tap')
    expect(disabledApprover.emitted('onReject')).toBeUndefined()
    expect(disabledApprover.emitted('onApprove')).toBeUndefined()
    const disabledApproved = mount(SeeVisitorCard, { props: { ...base, status: 'approved', isDisabled: true } })
    const pb = disabledApproved.findAll('.see-visitor-card__button')
    await pb[0].trigger('tap')
    await pb[1].trigger('tap')
    ;(disabledApproved.vm as any).showPass()
    ;(disabledApproved.vm as any).checkIn()
    expect(disabledApproved.emitted('onShowPass')).toBeUndefined()
    expect(disabledApproved.emitted('onCheckIn')).toBeUndefined()
    const disabledExpired = mount(SeeVisitorCard, { props: { ...base, status: 'expired', isDisabled: true } })
    await disabledExpired.find('.see-visitor-card__button').trigger('tap')
    expect(disabledExpired.emitted('onDetail')).toBeUndefined()
    const aria = mount(SeeVisitorCard, { props: { ...base, ariaLabel: '我的访客预约' } })
    expect(aria.attributes('aria-label')).toBe('我的访客预约')
    const auto = mount(SeeVisitorCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Visitor 张三 FK202612250001 Pending')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-visitor-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-visitor-card__copy').attributes('role')).toBe('button')
  })
})
