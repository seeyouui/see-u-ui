import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePayButton from '../../uni_modules/see-u-ui/components/see-pay-button/see-pay-button.vue'

describe('SeePayButton (MP-WEIXIN)', () => {
  it('submits formatted amount', async () => {
    const wrapper = mount(SeePayButton, { props: { amount: '8', isFixed: false } })
    await wrapper.find('.see-pay-button__btn').trigger('tap')
    expect(wrapper.emitted('onSubmit')?.[0]?.[0]).toBe('8.00')
    wrapper.unmount()
  })
})
