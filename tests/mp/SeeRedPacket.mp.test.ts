import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeRedPacket from '../../uni_modules/see-u-ui/components/see-red-packet/see-red-packet.vue'

describe('SeeRedPacket (MP-WEIXIN)', () => {
  it('opens the packet and renders claimed amount', async () => {
    const wrapper = mount(SeeRedPacket, { props: { sender: 'MP 好友' } })
    expect(wrapper.find('.see-red-packet__sender').text()).toContain('MP 好友')
    await wrapper.find('.see-red-packet__open').trigger('tap')
    expect(wrapper.emitted('onOpen')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ status: 'opened', amount: 18.8 })
    expect(wrapper.find('.see-red-packet__amount-value').text()).toBe('¥18.80')
    wrapper.unmount()
  })
})
