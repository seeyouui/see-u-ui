import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeRentCard from '../../uni_modules/see-u-ui/components/see-rent-card/see-rent-card.vue'

const base = {
  title: '阳光花园 3 栋 1202',
  contractNo: 'HT2026120001',
  landlord: '王先生',
  rent: 6800,
  period: '2026-01-01 至 2026-12-31',
  dueDate: '2027-01-01',
  address: '科技园南路 88 号',
  status: 'active' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

const buttonsOf = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('.see-rent-card__button-text').map((n) => n.text())

describe('SeeRentCard', () => {
  it('renders title, contract, landlord, rent, period, due date and address', () => {
    const wrapper = mount(SeeRentCard, { props: base })
    expect(wrapper.find('.see-rent-card__title').text()).toBe('阳光花园 3 栋 1202')
    expect(wrapper.find('.see-rent-card__no').text()).toBe('Contract No. HT2026120001')
    expect(wrapper.find('.see-rent-card__landlord .see-rent-card__meta-text').text()).toBe('王先生')
    expect(wrapper.find('.see-rent-card__address .see-rent-card__meta-text').text()).toBe('科技园南路 88 号')
    expect(wrapper.find('.see-rent-card__period .see-rent-card__meta-text').text()).toBe('2026-01-01 至 2026-12-31')
    expect(wrapper.find('.see-rent-card__due-text').text()).toBe('2027-01-01')
    expect(wrapper.find('.see-rent-card__currency').text()).toBe('¥')
    expect(wrapper.find('.see-rent-card__amount-text').text()).toBe('6800.00')
    expect(wrapper.find('.see-rent-card__amount-unit').text()).toBe('/mo')
    expect(wrapper.classes()).toContain('see-rent-card--active')
    expect(wrapper.find('.see-rent-card__status').text()).toBe('Active')
    expect(buttonsOf(wrapper)).toEqual(['View details', 'Renew'])
    expect((wrapper.vm as any).status).toBe('active')
    expect((wrapper.vm as any).rent).toBe(6800)
    expect((wrapper.vm as any).rentText).toBe('6800.00')
  })

  it('formats rent and hides optional fields', () => {
    const str = mount(SeeRentCard, { props: { ...base, rent: '5200.5', currency: '$' } })
    expect(str.find('.see-rent-card__amount-text').text()).toBe('5200.50')
    expect(str.find('.see-rent-card__currency').text()).toBe('$')
    const zeroDec = mount(SeeRentCard, { props: { ...base, rent: 12.9, decimals: 0 } })
    expect(zeroDec.find('.see-rent-card__amount-text').text()).toBe('13')
    const clamp = mount(SeeRentCard, { props: { ...base, rent: 1, decimals: 9 } })
    expect(clamp.find('.see-rent-card__amount-text').text()).toBe('1.0000')
    const badDec = mount(SeeRentCard, { props: { ...base, rent: 1, decimals: Number.NaN } })
    expect(badDec.find('.see-rent-card__amount-text').text()).toBe('1.00')
    for (const bad of [-3, Number.NaN, Number.POSITIVE_INFINITY, 'abc']) {
      const w = mount(SeeRentCard, { props: { ...base, rent: bad as any } })
      expect(w.find('.see-rent-card__amount-text').text()).toBe('0.00')
    }
    const noCurrency = mount(SeeRentCard, { props: { ...base, currency: '' } })
    expect(noCurrency.find('.see-rent-card__currency').exists()).toBe(false)
    const empty = mount(SeeRentCard, { props: { title: '房源' } })
    expect(empty.find('.see-rent-card__no-row').exists()).toBe(false)
    expect(empty.find('.see-rent-card__party-row').exists()).toBe(false)
    expect(empty.find('.see-rent-card__period-row').exists()).toBe(false)
    const addressOnly = mount(SeeRentCard, { props: { title: '房源', address: '1 号' } })
    expect(addressOnly.find('.see-rent-card__party-row').exists()).toBe(true)
    expect(addressOnly.find('.see-rent-card__landlord').exists()).toBe(false)
    const dueOnly = mount(SeeRentCard, { props: { title: '房源', dueDate: '2026-12-28' } })
    expect(dueOnly.find('.see-rent-card__period-row').exists()).toBe(true)
    expect(dueOnly.find('.see-rent-card__period').exists()).toBe(false)
    const invalid = mount(SeeRentCard, { props: { ...base, status: 'unknown' as any } })
    expect(invalid.classes()).toContain('see-rent-card--active')
    expect((invalid.vm as any).status).toBe('active')
  })

  it('copies contract number and emits onCopy on success only', async () => {
    const wrapper = mount(SeeRentCard, { props: base })
    await wrapper.find('.see-rent-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('HT2026120001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['HT2026120001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeRentCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-rent-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeRentCard, { props: { ...base, copyText: '复制合同' } })
    expect(custom.find('.see-rent-card__copy-text').text()).toBe('复制合同')
  })

  it('active and renewing show detail and renew; card tap emits onClick', async () => {
    for (const status of ['active', 'renewing'] as const) {
      const wrapper = mount(SeeRentCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-rent-card--' + status)
      expect(buttonsOf(wrapper)).toEqual(['View details', 'Renew'])
      const buttons = wrapper.findAll('.see-rent-card__button')
      await buttons[0].trigger('tap')
      await buttons[1].trigger('tap')
      expect(wrapper.emitted('onDetail')).toEqual([[status]])
      expect(wrapper.emitted('onRenew')).toEqual([[status]])
      expect(wrapper.emitted('onPay')).toBeUndefined()
      expect(wrapper.emitted('onClick')).toBeUndefined()
      await wrapper.trigger('tap')
      expect(wrapper.emitted('onClick')).toHaveLength(1)
      const vm = wrapper.vm as any
      vm.renew()
      vm.detail()
      vm.pay()
      expect(wrapper.emitted('onRenew')).toHaveLength(2)
      expect(wrapper.emitted('onDetail')).toHaveLength(2)
      expect(wrapper.emitted('onPay')).toBeUndefined()
    }
    expect(
      mount(SeeRentCard, { props: { ...base, status: 'renewing' } })
        .find('.see-rent-card__status')
        .text()
    ).toBe('Renewing')
    const custom = mount(SeeRentCard, { props: { ...base, detailText: '详情', renewText: '申请续租' } })
    expect(buttonsOf(custom)).toEqual(['详情', '申请续租'])
  })

  it('due soon and overdue show detail and pay rent', async () => {
    for (const status of ['dueSoon', 'overdue'] as const) {
      const wrapper = mount(SeeRentCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-rent-card--' + status)
      expect(buttonsOf(wrapper)).toEqual(['View details', 'Pay rent'])
      const buttons = wrapper.findAll('.see-rent-card__button')
      await buttons[0].trigger('tap')
      await buttons[1].trigger('tap')
      expect(wrapper.emitted('onDetail')).toEqual([[status]])
      expect(wrapper.emitted('onPay')).toEqual([[status]])
      expect(wrapper.emitted('onRenew')).toBeUndefined()
      expect(wrapper.emitted('onClick')).toBeUndefined()
      const vm = wrapper.vm as any
      vm.pay()
      vm.renew()
      expect(wrapper.emitted('onPay')).toHaveLength(2)
      expect(wrapper.emitted('onRenew')).toBeUndefined()
    }
    expect(
      mount(SeeRentCard, { props: { ...base, status: 'dueSoon' } })
        .find('.see-rent-card__status')
        .text()
    ).toBe('Due soon')
    expect(
      mount(SeeRentCard, { props: { ...base, status: 'overdue' } })
        .find('.see-rent-card__status')
        .text()
    ).toBe('Overdue')
    const custom = mount(SeeRentCard, { props: { ...base, status: 'overdue', payText: '立即缴费' } })
    expect(buttonsOf(custom)).toEqual(['View details', '立即缴费'])
  })

  it('ended shows detail only', async () => {
    const wrapper = mount(SeeRentCard, { props: { ...base, status: 'ended' } })
    expect(wrapper.classes()).toContain('see-rent-card--ended')
    expect(wrapper.find('.see-rent-card__status').text()).toBe('Ended')
    expect(buttonsOf(wrapper)).toEqual(['View details'])
    await wrapper.find('.see-rent-card__button').trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['ended']])
    const vm = wrapper.vm as any
    vm.detail()
    vm.pay()
    vm.renew()
    expect(wrapper.emitted('onDetail')).toHaveLength(2)
    expect(wrapper.emitted('onPay')).toBeUndefined()
    expect(wrapper.emitted('onRenew')).toBeUndefined()
    const hidden = mount(SeeRentCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-rent-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    const wrapper = mount(SeeRentCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-rent-card--disabled')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    for (const b of wrapper.findAll('.see-rent-card__button')) await b.trigger('tap')
    const vm = wrapper.vm as any
    vm.renew()
    vm.detail()
    vm.copy()
    expect(wrapper.emitted('onRenew')).toBeUndefined()
    expect(wrapper.emitted('onDetail')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    expect(wrapper.find('.see-rent-card__copy').exists()).toBe(false)
    for (const status of ['dueSoon', 'overdue', 'renewing', 'ended'] as const) {
      const w = mount(SeeRentCard, { props: { ...base, status, isDisabled: true } })
      for (const b of w.findAll('.see-rent-card__button')) await b.trigger('tap')
      ;(w.vm as any).pay()
      ;(w.vm as any).renew()
      ;(w.vm as any).detail()
      for (const ev of ['onPay', 'onRenew', 'onDetail']) expect(w.emitted(ev)).toBeUndefined()
    }
    const aria = mount(SeeRentCard, { props: { ...base, ariaLabel: '我的租约' } })
    expect(aria.attributes('aria-label')).toBe('我的租约')
    const auto = mount(SeeRentCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Rent card 阳光花园 3 栋 1202 HT2026120001 Active')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-rent-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-rent-card__button').attributes('aria-disabled')).toBe('false')
    expect(auto.find('.see-rent-card__copy').attributes('role')).toBe('button')
  })
})
