import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeRefund from '../../uni_modules/see-u-ui/components/see-refund/see-refund.vue'

describe('SeeRefund (MP-WEIXIN)', () => {
  it('renders amount, steps and handles card tap', async () => {
    const wrapper = mount(SeeRefund, {
      props: { status: 'processing', amount: 99, steps: [{ title: 'A' }, { title: 'B' }], current: 0 }
    })
    expect(wrapper.find('.see-refund__amount').text()).toBe('¥99.00')
    expect(wrapper.findAll('.see-refund__step--done')).toHaveLength(1)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    wrapper.unmount()
  })
})
