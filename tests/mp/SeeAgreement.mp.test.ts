import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeAgreement from '../../uni_modules/see-u-ui/components/see-agreement/see-agreement.vue'

describe('SeeAgreement (MP-WEIXIN)', () => {
  it('toggles and emits link click', async () => {
    const wrapper = mount(SeeAgreement, { props: { modelValue: false, links: [{ text: 'Terms' }] } })
    await wrapper.find('.see-agreement__box').trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(true)
    await wrapper.find('.see-agreement__link').trigger('tap')
    expect(wrapper.emitted('onLinkClick')).toHaveLength(1)
    wrapper.unmount()
  })
})
