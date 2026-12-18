import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeLogistics from '../../uni_modules/see-u-ui/components/see-logistics/see-logistics.vue'

describe('SeeLogistics (MP-WEIXIN)', () => {
  it('renders latest trace and handles tap', async () => {
    const wrapper = mount(SeeLogistics, { props: { status: 'delivering', latestText: '派送中', trackingNo: 'MP1' } })
    expect(wrapper.find('.see-logistics__latest').text()).toBe('派送中')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    wrapper.unmount()
  })
})
