import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeBillCard from '../../uni_modules/see-u-ui/components/see-bill-card/see-bill-card.vue'

const base = {
  title: '12 月电费账单',
  billNo: 'BILL202612250001',
  period: '2026-12-01 至 2026-12-31',
  amount: 236.5,
  dueDate: '2027-01-10'
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeBillCard', () => {
  it('renders title, bill no, amount, period and due date', () => {
    const wrapper = mount(SeeBillCard, { props: base })
    expect(wrapper.find('.see-bill-card__title').text()).toBe('12 月电费账单')
    expect(wrapper.find('.see-bill-card__no').text()).toBe('Bill No. BILL202612250001')
    expect(wrapper.find('.see-bill-card__currency').text()).toBe('¥')
    expect(wrapper.find('.see-bill-card__amount-text').text()).toBe('236.50')
    const meta = wrapper.findAll('.see-bill-card__meta-text').map((n) => n.text())
    expect(meta).toEqual(['2026-12-01 至 2026-12-31', '2027-01-10'])
    expect(wrapper.find('.see-bill-card__overdue').exists()).toBe(false)
    expect(wrapper.classes()).toContain('see-bill-card--unpaid')
    expect(wrapper.find('.see-bill-card__status').text()).toBe('Unpaid')
    expect(wrapper.find('.see-bill-card__button-text').text()).toBe('Pay')
    const vm = wrapper.vm as any
    expect(vm.status).toBe('unpaid')
    expect(vm.amount).toBe(236.5)
    expect(vm.amountText).toBe('236.50')
  })

  it('hides optional fields and currency', () => {
    const wrapper = mount(SeeBillCard, { props: { title: '账单' } })
    expect(wrapper.find('.see-bill-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-bill-card__meta').exists()).toBe(false)
    expect(wrapper.find('.see-bill-card__amount-text').text()).toBe('0.00')
    const noCurrency = mount(SeeBillCard, { props: { ...base, currency: '' } })
    expect(noCurrency.find('.see-bill-card__currency').exists()).toBe(false)
    const periodOnly = mount(SeeBillCard, { props: { ...base, dueDate: '' } })
    expect(periodOnly.findAll('.see-bill-card__meta-text')).toHaveLength(1)
  })

  it('normalizes amount, decimals and overdue days', () => {
    const text = (props: Record<string, any>) =>
      mount(SeeBillCard, { props: { ...base, ...props } })
        .find('.see-bill-card__amount-text')
        .text()
    expect(text({ amount: '12.345' })).toBe('12.35')
    expect(text({ amount: -5 })).toBe('0.00')
    expect(text({ amount: Number.NaN })).toBe('0.00')
    expect(text({ amount: Number.POSITIVE_INFINITY })).toBe('0.00')
    expect(text({ amount: 'abc' })).toBe('0.00')
    expect(text({ decimals: 0 })).toBe('237')
    expect(text({ decimals: 3 })).toBe('236.500')
    expect(text({ decimals: 9 })).toBe('236.5000')
    expect(text({ decimals: -1 })).toBe('237')
    expect(text({ decimals: 1.8 })).toBe('236.5')
    expect(text({ decimals: Number.NaN })).toBe('236.50')
    expect(text({ decimals: '3' })).toBe('236.500')
    const vm = mount(SeeBillCard, { props: { ...base, amount: -3 } }).vm as any
    expect(vm.amount).toBe(0)
    const overdue = (props: Record<string, any>) => mount(SeeBillCard, { props: { ...base, status: 'overdue', ...props } })
    expect(overdue({ overdueDays: 15 }).find('.see-bill-card__overdue').text()).toBe('15 day(s) overdue')
    expect(overdue({ overdueDays: 2.9 }).find('.see-bill-card__overdue').text()).toBe('2 day(s) overdue')
    expect(overdue({ overdueDays: '4' }).find('.see-bill-card__overdue').text()).toBe('4 day(s) overdue')
    expect(overdue({ overdueDays: -3 }).find('.see-bill-card__overdue').exists()).toBe(false)
    expect(overdue({ overdueDays: Number.NaN }).find('.see-bill-card__overdue').exists()).toBe(false)
    expect(overdue({ overdueDays: 0 }).find('.see-bill-card__overdue').exists()).toBe(false)
    const unpaid = mount(SeeBillCard, { props: { ...base, overdueDays: 5 } })
    expect(unpaid.find('.see-bill-card__overdue').exists()).toBe(false)
    const overdueOnly = overdue({ overdueDays: 3, period: '', dueDate: '' })
    expect(overdueOnly.find('.see-bill-card__meta').exists()).toBe(true)
  })

  it('copies bill no and emits onCopy on success only', async () => {
    const wrapper = mount(SeeBillCard, { props: base })
    await wrapper.find('.see-bill-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('BILL202612250001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['BILL202612250001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeBillCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-bill-card__copy').exists()).toBe(false)
    const custom = mount(SeeBillCard, { props: { ...base, copyText: '复制单号' } })
    expect(custom.find('.see-bill-card__copy-text').text()).toBe('复制单号')
  })

  it('action button emits status without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeBillCard, { props: base })
    await wrapper.find('.see-bill-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['unpaid']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const statuses = ['unpaid', 'paid', 'overdue', 'refunded'] as const
    const buttons = ['Pay', 'View bill', 'Pay now', 'View refund']
    const texts = statuses.map((status, i) => {
      const w = mount(SeeBillCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-bill-card--' + status)
      expect(w.find('.see-bill-card__button-text').text()).toBe(buttons[i])
      return w.find('.see-bill-card__status').text()
    })
    expect(new Set(texts).size).toBe(4)
    const overdue = mount(SeeBillCard, { props: { ...base, status: 'overdue' } })
    await overdue.find('.see-bill-card__button').trigger('tap')
    expect(overdue.emitted('onAction')).toEqual([['overdue']])
  })

  it('unknown status falls back; hidden button, disabled and aria label', async () => {
    const unknown = mount(SeeBillCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-bill-card--unpaid')
    expect((unknown.vm as any).status).toBe('unpaid')
    const custom = mount(SeeBillCard, { props: { ...base, buttonText: '联系客服' } })
    expect(custom.find('.see-bill-card__button-text').text()).toBe('联系客服')
    const hidden = mount(SeeBillCard, { props: { ...base, isShowButton: false } })
    expect(hidden.find('.see-bill-card__button').exists()).toBe(false)
    const wrapper = mount(SeeBillCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-bill-card--disabled')
    expect(wrapper.find('.see-bill-card__copy').exists()).toBe(false)
    expect(wrapper.find('.see-bill-card__button').attributes('aria-disabled')).toBe('true')
    await wrapper.find('.see-bill-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).not.toHaveBeenCalled()
    const aria = mount(SeeBillCard, { props: { ...base, ariaLabel: '我的账单' } })
    expect(aria.attributes('aria-label')).toBe('我的账单')
    const auto = mount(SeeBillCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Bill 12 月电费账单 BILL202612250001 Unpaid')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-bill-card__button').attributes('role')).toBe('button')
  })
})
