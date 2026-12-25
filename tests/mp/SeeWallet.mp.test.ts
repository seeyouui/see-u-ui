import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeWallet from '../../uni_modules/see-u-ui/components/see-wallet/see-wallet.vue'

describe('SeeWallet (MP-WEIXIN)', () => {
  it('renders balance and handles recharge tap', async () => {
    const wrapper = mount(SeeWallet, { props: { title: 'MP 钱包', balance: 66, frozen: 6 } })
    expect(wrapper.find('.see-wallet__title').text()).toBe('MP 钱包')
    expect(wrapper.find('.see-wallet__balance-value').text()).toBe('¥66.00')
    expect(wrapper.find('.see-wallet__stat-value').text()).toBe('¥6.00')
    await wrapper.find('.see-wallet__action--recharge').trigger('tap')
    expect(wrapper.emitted('onRecharge')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })
})
