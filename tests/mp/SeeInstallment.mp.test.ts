import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeInstallment from '../../uni_modules/see-u-ui/components/see-installment/see-installment.vue'

describe('SeeInstallment (MP-WEIXIN)', () => {
  it('renders plans and handles select and confirm taps', async () => {
    const wrapper = mount(SeeInstallment, {
      props: { amount: 600, plans: [{ periods: 3 }, { periods: 6, feeRate: 0.03 }] }
    })
    expect(wrapper.findAll('.see-installment__plan')).toHaveLength(2)
    expect((wrapper.vm as any).options[1].monthly).toBe(103)
    await wrapper.findAll('.see-installment__plan')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')).toEqual([[6]])
    await wrapper.setProps({ modelValue: 6 })
    expect((wrapper.vm as any).selected).toBe(6)
    await wrapper.find('.see-installment__confirm').trigger('tap')
    expect((wrapper.emitted('onConfirm') as any[])[0][0]).toBe(6)
    wrapper.unmount()
  })
})
