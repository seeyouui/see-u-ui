import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeInstallment from '../../uni_modules/see-u-ui/components/see-installment/see-installment.vue'

const plans = [{ periods: 3 }, { periods: 6, feeRate: 0.045 }, { periods: 12, feeRate: 0.075 }]
const base = { amount: 1200, plans }

const activeIndex = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('.see-installment__plan').findIndex((p) => p.classes().includes('see-installment__plan--active'))

describe('SeeInstallment', () => {
  it('renders amount and computed plans with fee and free badge', () => {
    const wrapper = mount(SeeInstallment, { props: base })
    expect(wrapper.find('.see-installment__amount-value').text()).toBe('¥1200.00')
    const items = wrapper.findAll('.see-installment__plan')
    expect(items).toHaveLength(3)
    expect(items[0].find('.see-installment__monthly').text()).toContain('400.00')
    expect(items[1].find('.see-installment__monthly').text()).toContain('209.00')
    expect(items[1].find('.see-installment__fee').text()).toContain('54.00')
    expect(items[2].find('.see-installment__fee').text()).toContain('90.00')
    expect(items[0].find('.see-installment__badge').exists()).toBe(true)
    expect(items[1].find('.see-installment__badge').exists()).toBe(false)
    const options = (wrapper.vm as any).options
    expect(options.map((o: any) => o.monthly)).toEqual([400, 209, 107.5])
    expect(options[1].fee).toBe(54)
    expect((wrapper.vm as any).selected).toBe(3)
    expect(activeIndex(wrapper)).toBe(0)
    expect(items[0].attributes('aria-checked')).toBe('true')
  })

  it('uses default plans and shared fee rate, and supports custom currency and labels', () => {
    const wrapper = mount(SeeInstallment, { props: { amount: 900, feeRate: 0.02 } })
    const options = (wrapper.vm as any).options
    expect(options.map((o: any) => o.periods)).toEqual([3, 6, 12])
    expect(options[0].fee).toBe(18)
    expect(options[0].monthly).toBe(306)
    const custom = mount(SeeInstallment, {
      props: { amount: 100, currency: '$', plans: [{ periods: 2, label: 'Low' }], title: 'Pay later', confirmText: 'Go' }
    })
    expect(custom.find('.see-installment__amount-value').text()).toBe('$100.00')
    expect(custom.find('.see-installment__label').text()).toBe('Low')
    expect(custom.find('.see-installment__title').text()).toBe('Pay later')
    expect(custom.find('.see-installment__confirm-text').text()).toBe('Go')
  })

  it('clamps amount, rates and decimals and handles non-finite and invalid plans', () => {
    const neg = mount(SeeInstallment, { props: { amount: -100, plans: [{ periods: 3, feeRate: -1 }] } })
    expect(neg.find('.see-installment__amount-value').text()).toBe('¥0.00')
    expect((neg.vm as any).options[0].fee).toBe(0)
    const bad = mount(SeeInstallment, { props: { amount: Number.NaN, feeRate: Number.POSITIVE_INFINITY, decimals: Number.NaN } })
    expect(bad.find('.see-installment__amount-value').text()).toBe('¥0.00')
    expect((bad.vm as any).options.every((o: any) => o.fee === 0)).toBe(true)
    const dec0 = mount(SeeInstallment, { props: { ...base, decimals: 0 } })
    expect(dec0.find('.see-installment__amount-value').text()).toBe('¥1200')
    const decNeg = mount(SeeInstallment, { props: { ...base, decimals: -2 } })
    expect(decNeg.find('.see-installment__amount-value').text()).toBe('¥1200')
    const decBig = mount(SeeInstallment, { props: { amount: 100, decimals: 9, plans: [{ periods: 3 }] } })
    expect(decBig.find('.see-installment__amount-value').text()).toBe('¥100.0000')
    expect((decBig.vm as any).options[0].monthly).toBe(33.3333)
    const dec1 = mount(SeeInstallment, { props: { amount: 100, decimals: 1.8, plans: [{ periods: 3 }] } })
    expect((dec1.vm as any).options[0].monthly).toBe(33.3)
    const invalid = mount(SeeInstallment, {
      props: {
        amount: 100,
        plans: [{ periods: 0 }, { periods: -3 }, { periods: Number.NaN }, { periods: 3.9 }, { periods: 3 }, null as any, { periods: 6 }]
      }
    })
    expect((invalid.vm as any).options.map((o: any) => o.periods)).toEqual([3, 6])
    const empty = mount(SeeInstallment, { props: { amount: 100, plans: [] } })
    expect(empty.find('.see-installment__empty').exists()).toBe(true)
    expect(empty.find('.see-installment__footer').exists()).toBe(false)
    expect((empty.vm as any).selected).toBe(0)
    const notArray = mount(SeeInstallment, { props: { amount: 100, plans: 'x' as any } })
    expect(notArray.find('.see-installment__empty').exists()).toBe(true)
  })

  it('selects plans, emits v-model and onChange, and falls back for unmatched modelValue', async () => {
    const wrapper = mount(SeeInstallment, { props: { ...base, modelValue: 6 } })
    expect(activeIndex(wrapper)).toBe(1)
    expect((wrapper.vm as any).selected).toBe(6)
    await wrapper.findAll('.see-installment__plan')[2].trigger('tap')
    expect(wrapper.emitted('update:modelValue')).toEqual([[12]])
    const change = wrapper.emitted('onChange') as any[]
    expect(change).toHaveLength(1)
    expect(change[0][0]).toBe(12)
    expect(change[0][1].periods).toBe(12)
    expect(change[0][1].fee).toBe(90)
    await wrapper.findAll('.see-installment__plan')[1].trigger('tap')
    expect(wrapper.emitted('onChange')).toHaveLength(1)
    const unmatched = mount(SeeInstallment, { props: { ...base, modelValue: 9 } })
    expect((unmatched.vm as any).selected).toBe(3)
    await unmatched.findAll('.see-installment__plan')[0].trigger('tap')
    expect(unmatched.emitted('update:modelValue')).toEqual([[3]])
    const badValue = mount(SeeInstallment, { props: { ...base, modelValue: Number.NaN } })
    expect((badValue.vm as any).selected).toBe(3)
  })

  it('confirm emits selected option; disabled and hidden confirm behave correctly', async () => {
    const wrapper = mount(SeeInstallment, { props: { ...base, modelValue: 12 } })
    await wrapper.find('.see-installment__confirm').trigger('tap')
    const confirm = wrapper.emitted('onConfirm') as any[]
    expect(confirm).toHaveLength(1)
    expect(confirm[0][0]).toBe(12)
    expect(confirm[0][1].monthly).toBe(107.5)
    const hidden = mount(SeeInstallment, { props: { ...base, isShowConfirm: false } })
    expect(hidden.find('.see-installment__footer').exists()).toBe(false)
    const disabled = mount(SeeInstallment, { props: { ...base, isDisabled: true } })
    expect(disabled.classes()).toContain('see-installment--disabled')
    await disabled.findAll('.see-installment__plan')[1].trigger('tap')
    await disabled.find('.see-installment__confirm').trigger('tap')
    expect(disabled.emitted('update:modelValue')).toBeUndefined()
    expect(disabled.emitted('onChange')).toBeUndefined()
    expect(disabled.emitted('onConfirm')).toBeUndefined()
    expect(disabled.find('.see-installment__confirm').attributes('aria-disabled')).toBe('true')
    const aria = mount(SeeInstallment, { props: { ...base, ariaLabel: '选择分期' } })
    expect(aria.attributes('aria-label')).toBe('选择分期')
    const auto = mount(SeeInstallment, { props: base })
    expect(auto.attributes('aria-label')).toContain('1200.00')
    expect(auto.find('.see-installment__plans').attributes('role')).toBe('radiogroup')
  })
})
