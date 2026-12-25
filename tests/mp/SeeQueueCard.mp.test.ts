import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeQueueCard from '../../uni_modules/see-u-ui/components/see-queue-card/see-queue-card.vue'

describe('SeeQueueCard (MP-WEIXIN)', () => {
  it('renders queue number and handles cancel and refresh taps', async () => {
    const wrapper = mount(SeeQueueCard, { props: { storeName: 'MP 门店', queueNo: 'A001', ahead: 2, waitMinutes: 6 } })
    expect(wrapper.find('.see-queue-card__number').text()).toBe('A001')
    expect((wrapper.vm as any).ahead).toBe(2)
    await wrapper.find('.see-queue-card__button--plain').trigger('tap')
    expect(wrapper.emitted('onCancel')).toHaveLength(1)
    await wrapper.findAll('.see-queue-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onRefresh')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })
})
