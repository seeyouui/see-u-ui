import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeStoreCard from '../../uni_modules/see-u-ui/components/see-store-card/see-store-card.vue'

describe('SeeStoreCard (MP-WEIXIN)', () => {
  it('renders store info and handles card tap', async () => {
    const wrapper = mount(SeeStoreCard, { props: { name: 'MP 门店', address: 'MP 地址', distance: '800m', status: 'closed' } })
    expect(wrapper.find('.see-store-card__name').text()).toBe('MP 门店')
    expect(wrapper.find('.see-store-card__distance').text()).toBe('800m')
    expect(wrapper.find('.see-store-card__status').classes()).toContain('see-store-card__status--closed')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    wrapper.unmount()
  })
})
