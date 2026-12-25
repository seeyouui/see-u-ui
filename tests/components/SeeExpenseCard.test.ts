import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeExpenseCard from '../../uni_modules/see-u-ui/components/see-expense-card/see-expense-card.vue'

const base = {
  title: '上海出差报销',
  expenseNo: 'BX202612250001',
  applicant: '张三',
  category: '差旅费',
  date: '2026-12-25',
  amount: 3280.5,
  itemCount: 4,
  note: '往返高铁与两晚住宿',
  status: 'draft' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeExpenseCard', () => {
  it('renders title, expense no, applicant, category, date, amount, item count and note', () => {
    const wrapper = mount(SeeExpenseCard, { props: base })
    expect(wrapper.find('.see-expense-card__title').text()).toBe('上海出差报销')
    expect(wrapper.find('.see-expense-card__no').text()).toBe('Expense No. BX202612250001')
    const meta = wrapper.findAll('.see-expense-card__meta-text').map((n) => n.text())
    expect(meta).toEqual(['张三', '差旅费', '2026-12-25'])
    expect(wrapper.find('.see-expense-card__amount').text()).toBe('¥3,280.50')
    expect(wrapper.find('.see-expense-card__items').text()).toBe('4 items')
    expect(wrapper.find('.see-expense-card__note').text()).toBe('Note：往返高铁与两晚住宿')
    expect(wrapper.classes()).toContain('see-expense-card--draft')
    expect(wrapper.find('.see-expense-card__status').text()).toBe('Draft')
    const buttons = wrapper.findAll('.see-expense-card__button-text').map((n) => n.text())
    expect(buttons).toEqual(['Edit', 'Submit'])
    const vm = wrapper.vm as any
    expect(vm.status).toBe('draft')
    expect(vm.amount).toBe(3280.5)
  })

  it('hides optional fields and shows zero amount', () => {
    const wrapper = mount(SeeExpenseCard, { props: { title: '通讯费报销' } })
    expect(wrapper.find('.see-expense-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-expense-card__meta').exists()).toBe(false)
    expect(wrapper.find('.see-expense-card__note').exists()).toBe(false)
    expect(wrapper.find('.see-expense-card__items').text()).toBe('')
    expect(wrapper.find('.see-expense-card__amount').text()).toBe('¥0.00')
    const categoryOnly = mount(SeeExpenseCard, { props: { title: '办公费', category: '办公费' } })
    expect(categoryOnly.find('.see-expense-card__meta').exists()).toBe(true)
    expect(categoryOnly.findAll('.see-expense-card__meta-text')).toHaveLength(1)
    const noCurrency = mount(SeeExpenseCard, { props: { ...base, currency: '' } })
    expect(noCurrency.find('.see-expense-card__amount').text()).toBe('3,280.50')
  })

  it('normalizes amount, decimals and item count', () => {
    const amount = (props: Record<string, any>) =>
      mount(SeeExpenseCard, { props: { ...base, ...props } })
        .find('.see-expense-card__amount')
        .text()
    expect(amount({ amount: '1234567.891' })).toBe('¥1,234,567.89')
    expect(amount({ amount: 999.5 })).toBe('¥999.50')
    expect(amount({ amount: 5600.5, decimals: 1 })).toBe('¥5,600.5')
    expect(amount({ decimals: 0 })).toBe('¥3,281')
    expect(amount({ decimals: 9 })).toBe('¥3,280.5000')
    expect(amount({ decimals: -2 })).toBe('¥3,281')
    expect(amount({ decimals: 3.9 })).toBe('¥3,280.500')
    expect(amount({ decimals: Number.NaN })).toBe('¥3,280.50')
    expect(amount({ decimals: '1' })).toBe('¥3,280.5')
    const vm = (props: Record<string, any>) => mount(SeeExpenseCard, { props: { ...base, ...props } }).vm as any
    expect(vm({ amount: -5 }).amount).toBe(0)
    expect(vm({ amount: Number.NaN }).amount).toBe(0)
    expect(vm({ amount: Number.POSITIVE_INFINITY }).amount).toBe(0)
    expect(vm({ amount: 'abc' }).amount).toBe(0)
    expect(vm({ amount: '99.9' }).amount).toBe(99.9)
    const items = (itemCount: any) =>
      mount(SeeExpenseCard, { props: { ...base, itemCount } })
        .find('.see-expense-card__items')
        .text()
    expect(items('3')).toBe('3 items')
    expect(items(2.8)).toBe('2 items')
    expect(items(-1)).toBe('')
    expect(items('abc')).toBe('')
    expect(items(0.5)).toBe('')
  })

  it('copies expense no and emits onCopy on success only', async () => {
    const wrapper = mount(SeeExpenseCard, { props: base })
    await wrapper.find('.see-expense-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('BX202612250001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['BX202612250001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeExpenseCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-expense-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeExpenseCard, { props: { ...base, copyText: '复制单号' } })
    expect(custom.find('.see-expense-card__copy-text').text()).toBe('复制单号')
  })

  it('draft edit and submit emit without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeExpenseCard, { props: base })
    const buttons = wrapper.findAll('.see-expense-card__button')
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onEdit')).toEqual([['draft']])
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onSubmit')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.edit()
    vm.submit()
    expect(wrapper.emitted('onEdit')).toHaveLength(2)
    expect(wrapper.emitted('onSubmit')).toHaveLength(2)
    const custom = mount(SeeExpenseCard, { props: { ...base, submitText: '提交审批', editText: '修改' } })
    expect(custom.findAll('.see-expense-card__button-text').map((n) => n.text())).toEqual(['修改', '提交审批'])
  })

  it('rejected shows detail and edit; other statuses show detail button with status', async () => {
    const rejected = mount(SeeExpenseCard, { props: { ...base, status: 'rejected' } })
    expect(rejected.find('.see-expense-card__status').text()).toBe('Rejected')
    const rb = rejected.findAll('.see-expense-card__button')
    expect(rb.map((b) => b.text())).toEqual(['View details', 'Edit'])
    await rb[0].trigger('tap')
    await rb[1].trigger('tap')
    expect(rejected.emitted('onDetail')).toEqual([['rejected']])
    expect(rejected.emitted('onEdit')).toEqual([['rejected']])
    expect(rejected.emitted('onClick')).toBeUndefined()
    ;(rejected.vm as any).submit()
    expect(rejected.emitted('onSubmit')).toBeUndefined()
    const statuses = ['pending', 'approved', 'paid'] as const
    const labels = ['Pending', 'Approved', 'Paid']
    for (const [i, status] of statuses.entries()) {
      const w = mount(SeeExpenseCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-expense-card--' + status)
      expect(w.find('.see-expense-card__status').text()).toBe(labels[i])
      const buttons = w.findAll('.see-expense-card__button')
      expect(buttons).toHaveLength(1)
      expect(buttons[0].find('.see-expense-card__button-text').text()).toBe('View details')
      await buttons[0].trigger('tap')
      expect(w.emitted('onDetail')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      ;(w.vm as any).edit()
      ;(w.vm as any).submit()
      expect(w.emitted('onEdit')).toBeUndefined()
      expect(w.emitted('onSubmit')).toBeUndefined()
    }
    const custom = mount(SeeExpenseCard, { props: { ...base, status: 'paid', detailText: '打款记录' } })
    expect(custom.find('.see-expense-card__button-text').text()).toBe('打款记录')
  })

  it('unknown status falls back; hidden actions, disabled and aria label', async () => {
    const unknown = mount(SeeExpenseCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-expense-card--draft')
    expect((unknown.vm as any).status).toBe('draft')
    const hidden = mount(SeeExpenseCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-expense-card__footer').exists()).toBe(false)
    const wrapper = mount(SeeExpenseCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-expense-card--disabled')
    expect(wrapper.find('.see-expense-card__copy').exists()).toBe(false)
    const buttons = wrapper.findAll('.see-expense-card__button')
    expect(buttons[0].attributes('aria-disabled')).toBe('true')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onEdit')).toBeUndefined()
    expect(wrapper.emitted('onSubmit')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).submit()
    ;(wrapper.vm as any).edit()
    ;(wrapper.vm as any).copy()
    expect(wrapper.emitted('onSubmit')).toBeUndefined()
    expect(wrapper.emitted('onEdit')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    const disabledRejected = mount(SeeExpenseCard, { props: { ...base, status: 'rejected', isDisabled: true } })
    const drb = disabledRejected.findAll('.see-expense-card__button')
    await drb[0].trigger('tap')
    await drb[1].trigger('tap')
    expect(disabledRejected.emitted('onDetail')).toBeUndefined()
    expect(disabledRejected.emitted('onEdit')).toBeUndefined()
    const aria = mount(SeeExpenseCard, { props: { ...base, ariaLabel: '我的报销' } })
    expect(aria.attributes('aria-label')).toBe('我的报销')
    const auto = mount(SeeExpenseCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Expense 上海出差报销 BX202612250001 Draft')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-expense-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-expense-card__copy').attributes('role')).toBe('button')
  })
})
