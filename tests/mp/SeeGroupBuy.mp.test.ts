import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeGroupBuy from '../../uni_modules/see-u-ui/components/see-group-buy/see-group-buy.vue'

describe('SeeGroupBuy (MP-WEIXIN)', () => {
  it('renders price and remaining and handles join tap', async () => {
    const wrapper = mount(SeeGroupBuy, { props: { title: 'MP 拼团', price: 9.9, groupSize: 4, joined: 1 } })
    expect(wrapper.find('.see-group-buy__title').text()).toBe('MP 拼团')
    expect(wrapper.find('.see-group-buy__price').text()).toBe('¥9.90')
    expect((wrapper.vm as any).remaining).toBe(3)
    await wrapper.find('.see-group-buy__button').trigger('tap')
    expect(wrapper.emitted('onJoin')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })
})
