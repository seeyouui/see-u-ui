import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeFlashSale from '../../uni_modules/see-u-ui/components/see-flash-sale/see-flash-sale.vue'

describe('SeeFlashSale (MP-WEIXIN)', () => {
  it('renders price and progress and handles buy tap', async () => {
    const wrapper = mount(SeeFlashSale, { props: { title: 'MP 秒杀', price: 9.9, sold: 3, total: 10 } })
    expect(wrapper.find('.see-flash-sale__title').text()).toBe('MP 秒杀')
    expect(wrapper.find('.see-flash-sale__price').text()).toBe('¥9.90')
    expect((wrapper.vm as any).percent).toBe(30)
    await wrapper.find('.see-flash-sale__button').trigger('tap')
    expect(wrapper.emitted('onBuy')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })
})
