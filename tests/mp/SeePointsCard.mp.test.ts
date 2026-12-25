import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePointsCard from '../../uni_modules/see-u-ui/components/see-points-card/see-points-card.vue'

describe('SeePointsCard (MP-WEIXIN)', () => {
  it('renders points and handles redeem tap', async () => {
    const wrapper = mount(SeePointsCard, {
      props: { points: 1500, nextLevelPoints: 3000, expiringPoints: 20 }
    })
    expect(wrapper.find('.see-points-card__points').text()).toBe('1,500')
    expect((wrapper.vm as any).percent).toBe(50)
    await wrapper.find('.see-points-card__button--primary').trigger('tap')
    expect(wrapper.emitted('onRedeem')).toEqual([[1500]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('frozen status blocks redeem', async () => {
    const wrapper = mount(SeePointsCard, { props: { points: 99, status: 'frozen' } })
    await wrapper.find('.see-points-card__button--primary').trigger('tap')
    expect(wrapper.emitted('onRedeem')).toBeUndefined()
    wrapper.unmount()
  })
})
