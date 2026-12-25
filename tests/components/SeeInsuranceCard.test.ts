import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeInsuranceCard from '../../uni_modules/see-u-ui/components/see-insurance-card/see-insurance-card.vue'

const base = {
  policyName: '综合意外险',
  policyNo: 'P202612250001',
  insured: '张三',
  startDate: '2026-01-01',
  endDate: '2026-12-31',
  coverage: 500000,
  premium: 128,
  daysLeft: 30,
  status: 'active' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeInsuranceCard', () => {
  it('renders name, policy no, insured, period, coverage, premium and days left', () => {
    const wrapper = mount(SeeInsuranceCard, { props: base })
    expect(wrapper.find('.see-insurance-card__name').text()).toBe('综合意外险')
    expect(wrapper.find('.see-insurance-card__no').text()).toBe('Policy No. P202612250001')
    const meta = wrapper.findAll('.see-insurance-card__meta-text').map((n) => n.text())
    expect(meta).toEqual(['张三', '2026-01-01 ~ 2026-12-31'])
    const amounts = wrapper.findAll('.see-insurance-card__amount').map((n) => n.text())
    expect(amounts).toEqual(['¥500000.00', '¥128.00'])
    expect(wrapper.find('.see-insurance-card__days').text()).toBe('30 days left')
    expect(wrapper.classes()).toContain('see-insurance-card--active')
    expect(wrapper.find('.see-insurance-card__status').text()).toBe('Active')
    expect(wrapper.find('.see-insurance-card__button-text').text()).toBe('File a claim')
    const vm = wrapper.vm as any
    expect(vm.status).toBe('active')
    expect(vm.coverage).toBe(500000)
    expect(vm.premium).toBe(128)
    expect(vm.daysLeft).toBe(30)
  })

  it('hides optional fields', () => {
    const wrapper = mount(SeeInsuranceCard, { props: { policyName: '旅行险' } })
    expect(wrapper.find('.see-insurance-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-insurance-card__meta').exists()).toBe(false)
    expect(wrapper.find('.see-insurance-card__amounts').exists()).toBe(false)
    expect(wrapper.find('.see-insurance-card__days').exists()).toBe(false)
    expect(wrapper.find('.see-insurance-card__footer').exists()).toBe(true)
    const endOnly = mount(SeeInsuranceCard, { props: { policyName: '保单', endDate: '2026-12-31' } })
    expect(endOnly.find('.see-insurance-card__meta-text').text()).toBe('~ 2026-12-31')
    const premiumOnly = mount(SeeInsuranceCard, { props: { policyName: '保单', premium: 39 } })
    expect(premiumOnly.findAll('.see-insurance-card__amount').map((n) => n.text())).toEqual(['¥39.00'])
    const noCurrency = mount(SeeInsuranceCard, { props: { ...base, currency: '' } })
    expect(noCurrency.findAll('.see-insurance-card__amount').map((n) => n.text())).toEqual(['500000.00', '128.00'])
    const hiddenButton = mount(SeeInsuranceCard, { props: { policyName: '保单', isShowButton: false } })
    expect(hiddenButton.find('.see-insurance-card__footer').exists()).toBe(false)
  })

  it('normalizes amounts, decimals and days left', () => {
    const amounts = (props: Record<string, any>) =>
      mount(SeeInsuranceCard, { props: { ...base, ...props } })
        .findAll('.see-insurance-card__amount')
        .map((n) => n.text())
    expect(amounts({ premium: '12.345' })).toEqual(['¥500000.00', '¥12.35'])
    expect(amounts({ premium: 99.5, decimals: 1 })).toEqual(['¥500000.0', '¥99.5'])
    expect(amounts({ decimals: 0 })).toEqual(['¥500000', '¥128'])
    expect(amounts({ decimals: 9 })).toEqual(['¥500000.0000', '¥128.0000'])
    expect(amounts({ decimals: -2 })).toEqual(['¥500000', '¥128'])
    expect(amounts({ decimals: 3.9 })).toEqual(['¥500000.000', '¥128.000'])
    expect(amounts({ decimals: Number.NaN })).toEqual(['¥500000.00', '¥128.00'])
    expect(amounts({ decimals: '1' })).toEqual(['¥500000.0', '¥128.0'])
    expect(amounts({ coverage: -1 })).toEqual(['¥128.00'])
    const vm = (props: Record<string, any>) => mount(SeeInsuranceCard, { props: { ...base, ...props } }).vm as any
    expect(vm({ coverage: -5 }).coverage).toBe(0)
    expect(vm({ premium: Number.NaN }).premium).toBe(0)
    expect(vm({ premium: Number.POSITIVE_INFINITY }).premium).toBe(0)
    expect(vm({ coverage: 'abc' }).coverage).toBe(0)
    expect(vm({ coverage: '1200.5' }).coverage).toBe(1200.5)
    const days = (daysLeft: any) => (mount(SeeInsuranceCard, { props: { ...base, daysLeft } }).vm as any).daysLeft
    expect(days(0)).toBe(0)
    expect(days(12.9)).toBe(12)
    expect(days('7')).toBe(7)
    expect(days(-1)).toBe(-1)
    expect(days(-30)).toBe(-1)
    expect(days(Number.NaN)).toBe(-1)
    expect(days(Number.POSITIVE_INFINITY)).toBe(-1)
    expect(days('abc')).toBe(-1)
    const zero = mount(SeeInsuranceCard, { props: { ...base, daysLeft: 0 } })
    expect(zero.find('.see-insurance-card__days').text()).toBe('0 days left')
    const unset = mount(SeeInsuranceCard, { props: { ...base, daysLeft: -1 } })
    expect(unset.find('.see-insurance-card__days').exists()).toBe(false)
    const pending = mount(SeeInsuranceCard, { props: { ...base, status: 'pending' } })
    expect(pending.find('.see-insurance-card__days').exists()).toBe(false)
    const expired = mount(SeeInsuranceCard, { props: { ...base, status: 'expired' } })
    expect(expired.find('.see-insurance-card__days').exists()).toBe(false)
  })

  it('copies policy no and emits onCopy on success only', async () => {
    const wrapper = mount(SeeInsuranceCard, { props: base })
    await wrapper.find('.see-insurance-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('P202612250001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['P202612250001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeInsuranceCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-insurance-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeInsuranceCard, { props: { ...base, copyText: '复制保单号' } })
    expect(custom.find('.see-insurance-card__copy-text').text()).toBe('复制保单号')
  })

  it('action button emits status without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeInsuranceCard, { props: base })
    await wrapper.find('.see-insurance-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['active']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const statuses = ['pending', 'active', 'expired', 'surrendered'] as const
    const buttons = ['View policy', 'File a claim', 'Renew', 'View details']
    const labels = ['Pending', 'Active', 'Expired', 'Surrendered']
    statuses.forEach((status, i) => {
      const w = mount(SeeInsuranceCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-insurance-card--' + status)
      expect(w.find('.see-insurance-card__button-text').text()).toBe(buttons[i])
      expect(w.find('.see-insurance-card__status').text()).toBe(labels[i])
    })
    const expired = mount(SeeInsuranceCard, { props: { ...base, status: 'expired' } })
    await expired.find('.see-insurance-card__button').trigger('tap')
    expect(expired.emitted('onAction')).toEqual([['expired']])
  })

  it('unknown status falls back; hidden button, disabled and aria label', async () => {
    const unknown = mount(SeeInsuranceCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-insurance-card--pending')
    expect((unknown.vm as any).status).toBe('pending')
    const custom = mount(SeeInsuranceCard, { props: { ...base, buttonText: '下载保单' } })
    expect(custom.find('.see-insurance-card__button-text').text()).toBe('下载保单')
    const hidden = mount(SeeInsuranceCard, { props: { ...base, isShowButton: false } })
    expect(hidden.find('.see-insurance-card__button').exists()).toBe(false)
    expect(hidden.find('.see-insurance-card__days').exists()).toBe(true)
    const wrapper = mount(SeeInsuranceCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-insurance-card--disabled')
    expect(wrapper.find('.see-insurance-card__copy').exists()).toBe(false)
    expect(wrapper.find('.see-insurance-card__button').attributes('aria-disabled')).toBe('true')
    await wrapper.find('.see-insurance-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).not.toHaveBeenCalled()
    const aria = mount(SeeInsuranceCard, { props: { ...base, ariaLabel: '我的保单' } })
    expect(aria.attributes('aria-label')).toBe('我的保单')
    const auto = mount(SeeInsuranceCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Policy 综合意外险 P202612250001 Active')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-insurance-card__button').attributes('role')).toBe('button')
  })
})
