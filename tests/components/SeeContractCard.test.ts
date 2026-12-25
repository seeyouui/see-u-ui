import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeContractCard from '../../uni_modules/see-u-ui/components/see-contract-card/see-contract-card.vue'

const base = {
  name: '软件服务合同',
  contractNo: 'HT202612250001',
  party: '上海示例科技有限公司',
  startDate: '2026-01-01',
  endDate: '2026-12-31',
  amount: 12800,
  status: 'active' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeContractCard', () => {
  it('renders name, contract no, party, term and amount', () => {
    const wrapper = mount(SeeContractCard, { props: base })
    expect(wrapper.find('.see-contract-card__name').text()).toBe('软件服务合同')
    expect(wrapper.find('.see-contract-card__no').text()).toBe('Contract No. HT202612250001')
    const meta = wrapper.findAll('.see-contract-card__meta-text').map((n) => n.text())
    expect(meta).toEqual(['上海示例科技有限公司', '2026-01-01 ~ 2026-12-31'])
    expect(wrapper.find('.see-contract-card__amount').text()).toBe('¥12800.00')
    expect(wrapper.find('.see-contract-card__progress').exists()).toBe(false)
    expect(wrapper.classes()).toContain('see-contract-card--active')
    expect(wrapper.find('.see-contract-card__status').text()).toBe('Active')
    expect(wrapper.find('.see-contract-card__button-text').text()).toBe('View contract')
    const vm = wrapper.vm as any
    expect(vm.status).toBe('active')
    expect(vm.amount).toBe(12800)
    expect(vm.signProgress).toBe(0)
  })

  it('hides optional fields', () => {
    const wrapper = mount(SeeContractCard, { props: { name: '保密协议' } })
    expect(wrapper.find('.see-contract-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-contract-card__meta').exists()).toBe(false)
    const endOnly = mount(SeeContractCard, { props: { name: '合同', endDate: '2026-12-31' } })
    expect(endOnly.find('.see-contract-card__meta-text').text()).toBe('~ 2026-12-31')
    const noCurrency = mount(SeeContractCard, { props: { ...base, currency: '' } })
    expect(noCurrency.find('.see-contract-card__amount').text()).toBe('12800.00')
  })

  it('normalizes amount, decimals and sign progress', () => {
    const amount = (props: Record<string, any>) =>
      mount(SeeContractCard, { props: { ...base, ...props } })
        .find('.see-contract-card__amount')
        .text()
    expect(amount({ amount: '12.345' })).toBe('¥12.35')
    expect(amount({ amount: 5600.5, decimals: 1 })).toBe('¥5600.5')
    expect(amount({ decimals: 0 })).toBe('¥12800')
    expect(amount({ decimals: 9 })).toBe('¥12800.0000')
    expect(amount({ decimals: -2 })).toBe('¥12800')
    expect(amount({ decimals: 3.9 })).toBe('¥12800.000')
    expect(amount({ decimals: Number.NaN })).toBe('¥12800.00')
    expect(amount({ decimals: '1' })).toBe('¥12800.0')
    const vm = (props: Record<string, any>) => mount(SeeContractCard, { props: { ...base, ...props } }).vm as any
    expect(vm({ amount: -5 }).amount).toBe(0)
    expect(vm({ amount: Number.NaN }).amount).toBe(0)
    expect(vm({ amount: Number.POSITIVE_INFINITY }).amount).toBe(0)
    expect(vm({ amount: 'abc' }).amount).toBe(0)
    const hiddenAmount = mount(SeeContractCard, { props: { ...base, amount: -1 } })
    expect(hiddenAmount.find('.see-contract-card__amount').exists()).toBe(false)
    const progress = (signProgress: any) => (mount(SeeContractCard, { props: { ...base, status: 'pending', signProgress } }).vm as any).signProgress
    expect(progress(50)).toBe(50)
    expect(progress(33.9)).toBe(33)
    expect(progress('40')).toBe(40)
    expect(progress(-1)).toBe(0)
    expect(progress(150)).toBe(100)
    expect(progress(Number.NaN)).toBe(0)
    expect(progress(Number.POSITIVE_INFINITY)).toBe(0)
    const pending = mount(SeeContractCard, { props: { ...base, status: 'pending', signProgress: 50 } })
    expect(pending.find('.see-contract-card__bar').attributes('style')).toContain('width: 50%')
    expect(pending.find('.see-contract-card__progress-text').text()).toBe('Signed 50%')
    const zero = mount(SeeContractCard, { props: { ...base, status: 'pending' } })
    expect(zero.find('.see-contract-card__progress').exists()).toBe(true)
  })

  it('copies contract no and emits onCopy on success only', async () => {
    const wrapper = mount(SeeContractCard, { props: base })
    await wrapper.find('.see-contract-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('HT202612250001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['HT202612250001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeContractCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-contract-card__copy').exists()).toBe(false)
    const custom = mount(SeeContractCard, { props: { ...base, copyText: '复制编号' } })
    expect(custom.find('.see-contract-card__copy-text').text()).toBe('复制编号')
  })

  it('action button emits status without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeContractCard, { props: base })
    await wrapper.find('.see-contract-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['active']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const statuses = ['draft', 'pending', 'active', 'expired', 'terminated'] as const
    const buttons = ['Continue editing', 'Sign', 'View contract', 'Renew', 'View details']
    const texts = statuses.map((status, i) => {
      const w = mount(SeeContractCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-contract-card--' + status)
      expect(w.find('.see-contract-card__button-text').text()).toBe(buttons[i])
      return w.find('.see-contract-card__status').text()
    })
    expect(new Set(texts).size).toBe(5)
    const pending = mount(SeeContractCard, { props: { ...base, status: 'pending' } })
    await pending.find('.see-contract-card__button').trigger('tap')
    expect(pending.emitted('onAction')).toEqual([['pending']])
  })

  it('unknown status falls back; hidden button, disabled and aria label', async () => {
    const unknown = mount(SeeContractCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-contract-card--draft')
    expect((unknown.vm as any).status).toBe('draft')
    const custom = mount(SeeContractCard, { props: { ...base, buttonText: '下载合同' } })
    expect(custom.find('.see-contract-card__button-text').text()).toBe('下载合同')
    const hidden = mount(SeeContractCard, { props: { ...base, isShowButton: false } })
    expect(hidden.find('.see-contract-card__button').exists()).toBe(false)
    const wrapper = mount(SeeContractCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-contract-card--disabled')
    expect(wrapper.find('.see-contract-card__copy').exists()).toBe(false)
    expect(wrapper.find('.see-contract-card__button').attributes('aria-disabled')).toBe('true')
    await wrapper.find('.see-contract-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).not.toHaveBeenCalled()
    const aria = mount(SeeContractCard, { props: { ...base, ariaLabel: '我的合同' } })
    expect(aria.attributes('aria-label')).toBe('我的合同')
    const auto = mount(SeeContractCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Contract 软件服务合同 HT202612250001 Active')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-contract-card__button').attributes('role')).toBe('button')
  })
})
