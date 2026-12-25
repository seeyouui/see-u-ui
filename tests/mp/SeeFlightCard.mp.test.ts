import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeFlightCard from '../../uni_modules/see-u-ui/components/see-flight-card/see-flight-card.vue'

describe('SeeFlightCard (MP-WEIXIN)', () => {
  it('renders route and handles action tap', async () => {
    const wrapper = mount(SeeFlightCard, {
      props: { flightNo: 'MU2', fromCode: 'SHA', toCode: 'PEK', departTime: '07:00', arriveTime: '09:10', status: 'boarding' }
    })
    expect(wrapper.findAll('.see-flight-card__time')).toHaveLength(2)
    expect((wrapper.vm as any).status).toBe('boarding')
    await wrapper.find('.see-flight-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['boarding']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('cancelled status blocks action', async () => {
    const wrapper = mount(SeeFlightCard, { props: { flightNo: 'MU3', status: 'cancelled', stops: 2 } })
    expect((wrapper.vm as any).stops).toBe(2)
    await wrapper.find('.see-flight-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    wrapper.unmount()
  })
})
