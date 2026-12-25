import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeReceiptCard from '../../uni_modules/see-u-ui/components/see-receipt-card/see-receipt-card.vue'

describe('SeeReceiptCard (MP-WEIXIN)', () => {
  it('renders items and handles action tap', async () => {
    const wrapper = mount(SeeReceiptCard, {
      props: { merchant: 'MP 商店', receiptNo: 'MP001', amount: 9.9, items: [{ label: '商品', value: '¥9.90' }], status: 'pending' }
    })
    expect(wrapper.findAll('.see-receipt-card__item')).toHaveLength(1)
    expect((wrapper.vm as any).amount).toBe('9.90')
    await wrapper.find('.see-receipt-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['pending']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })
})
