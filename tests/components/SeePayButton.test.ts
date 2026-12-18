import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePayButton from '../../uni_modules/see-u-ui/components/see-pay-button/see-pay-button.vue'

describe('SeePayButton', () => {
  it('formats amount and emits onSubmit', async () => {
    const wrapper = mount(SeePayButton, {
      props: { amount: 12.5, isFixed: false }
    })
    expect(wrapper.find('.see-pay-button__amount').text()).toContain('12.50')
    await wrapper.find('.see-pay-button__btn').trigger('tap')
    expect(wrapper.emitted('onSubmit')?.[0]?.[0]).toBe('12.50')
  })

  it('does not emit when disabled or loading', async () => {
    const disabled = mount(SeePayButton, { props: { amount: 1, isDisabled: true, isFixed: false } })
    await disabled.find('.see-pay-button__btn').trigger('tap')
    expect(disabled.emitted('onSubmit')).toBeUndefined()

    const loading = mount(SeePayButton, { props: { amount: 1, isLoading: true, isFixed: false } })
    await loading.find('.see-pay-button__btn').trigger('tap')
    expect(loading.emitted('onSubmit')).toBeUndefined()
    expect(loading.find('.see-pay-button__btn-text').text().length).toBeGreaterThan(0)
  })
})
