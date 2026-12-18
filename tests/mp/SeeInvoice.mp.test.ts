import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeInvoice from '../../uni_modules/see-u-ui/components/see-invoice/see-invoice.vue'

describe('SeeInvoice (MP-WEIXIN)', () => {
  it('renders company invoice and handles tap', async () => {
    const wrapper = mount(SeeInvoice, { props: { invoiceType: 'company', title: 'MP Co', taxNo: 'T9' } })
    expect(wrapper.find('.see-invoice__title').text()).toBe('MP Co')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    wrapper.unmount()
  })
})
