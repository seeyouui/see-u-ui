import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTrainCard from '../../uni_modules/see-u-ui/components/see-train-card/see-train-card.vue'

describe('SeeTrainCard (MP-WEIXIN)', () => {
  it('renders route and handles action tap', async () => {
    const wrapper = mount(SeeTrainCard, {
      props: { trainNo: 'D2286', departTime: '18:10', arriveTime: '20:05', price: 117.5, status: 'pending' }
    })
    expect(wrapper.find('.see-train-card__amount').text()).toBe('¥117.50')
    expect((wrapper.vm as any).status).toBe('pending')
    await wrapper.find('.see-train-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['pending']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('refunded status blocks action', async () => {
    const wrapper = mount(SeeTrainCard, { props: { trainNo: 'G1', status: 'refunded', price: 'abc' } })
    expect((wrapper.vm as any).price).toBe('0.00')
    await wrapper.find('.see-train-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    wrapper.unmount()
  })
})
