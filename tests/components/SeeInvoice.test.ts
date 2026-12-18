import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeInvoice from '../../uni_modules/see-u-ui/components/see-invoice/see-invoice.vue'

describe('SeeInvoice', () => {
  it('shows empty state and emits onClick', async () => {
    const wrapper = mount(SeeInvoice)
    expect(wrapper.find('.see-invoice__empty').exists()).toBe(true)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('renders personal title with default badge', () => {
    const wrapper = mount(SeeInvoice, { props: { title: '张三', isDefault: true } })
    expect(wrapper.find('.see-invoice__title').text()).toBe('张三')
    expect(wrapper.find('.see-invoice__default').exists()).toBe(true)
    expect(wrapper.find('.see-invoice__tax').exists()).toBe(false)
    const vm = wrapper.vm as unknown as { isEmpty: boolean; isValid: boolean }
    expect(vm.isEmpty).toBe(false)
    expect(vm.isValid).toBe(true)
  })

  it('warns when company title lacks tax number; valid with tax number', () => {
    const missing = mount(SeeInvoice, { props: { invoiceType: 'company', title: 'ACME' } })
    expect(missing.find('.see-invoice__warn').exists()).toBe(true)
    expect((missing.vm as unknown as { isValid: boolean }).isValid).toBe(false)

    const ok = mount(SeeInvoice, { props: { invoiceType: 'company', title: 'ACME', taxNo: 'T123' } })
    expect(ok.find('.see-invoice__warn').exists()).toBe(false)
    expect(ok.find('.see-invoice__tax').text()).toContain('T123')
    expect((ok.vm as unknown as { isValid: boolean }).isValid).toBe(true)
  })

  it('does not emit when not editable or disabled', async () => {
    const ro = mount(SeeInvoice, { props: { title: 'A', editable: false } })
    await ro.trigger('tap')
    expect(ro.emitted('onClick')).toBeUndefined()

    const dis = mount(SeeInvoice, { props: { title: 'A', isDisabled: true } })
    await dis.trigger('tap')
    expect(dis.emitted('onClick')).toBeUndefined()
  })
})
