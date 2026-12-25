import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeAddressCard from '../../uni_modules/see-u-ui/components/see-address-card/see-address-card.vue'

describe('SeeAddressCard (MP-WEIXIN)', () => {
  it('renders address and handles card tap', async () => {
    const wrapper = mount(SeeAddressCard, { props: { name: 'MP 用户', phone: '139****1111', address: 'MP 地址' } })
    expect(wrapper.find('.see-address-card__name').text()).toBe('MP 用户')
    expect(wrapper.find('.see-address-card__address').text()).toBe('MP 地址')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    wrapper.unmount()
  })
})
