import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePickupCode from '../../uni_modules/see-u-ui/components/see-pickup-code/see-pickup-code.vue'

describe('SeePickupCode (MP-WEIXIN)', () => {
  it('renders grouped code and handles card tap', async () => {
    const wrapper = mount(SeePickupCode, { props: { code: '83651209', storeName: 'MP 自提点' } })
    expect(wrapper.find('.see-pickup-code__code').text()).toBe('8365 1209')
    expect(wrapper.find('.see-pickup-code__store').text()).toBe('MP 自提点')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    wrapper.unmount()
  })
})
