import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCheckIn from '../../uni_modules/see-u-ui/components/see-check-in/see-check-in.vue'

describe('SeeCheckIn (MP-WEIXIN)', () => {
  it('renders days and handles check-in tap', async () => {
    const wrapper = mount(SeeCheckIn, {
      props: {
        title: 'MP 签到',
        streak: 1,
        days: [
          { label: '周一', isChecked: true },
          { label: '周二', isToday: true }
        ]
      }
    })
    expect(wrapper.find('.see-check-in__title').text()).toBe('MP 签到')
    expect(wrapper.findAll('.see-check-in__day')).toHaveLength(2)
    await wrapper.find('.see-check-in__button').trigger('tap')
    expect(wrapper.emitted('onCheckIn')).toHaveLength(1)
    wrapper.unmount()
  })
})
