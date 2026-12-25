import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeParkingCard from '../../uni_modules/see-u-ui/components/see-parking-card/see-parking-card.vue'

describe('SeeParkingCard (MP-WEIXIN)', () => {
  it('renders duration and handles pay tap', async () => {
    const wrapper = mount(SeeParkingCard, { props: { plate: 'MP·001', duration: 61, fee: 5, status: 'unpaid' } })
    expect(wrapper.find('.see-parking-card__duration').text()).toBe('1 小时 1 分钟')
    expect((wrapper.vm as any).fee).toBe('5.00')
    await wrapper.find('.see-parking-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['unpaid']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })
})
