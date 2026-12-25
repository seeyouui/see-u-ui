import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCheckIn from '../../uni_modules/see-u-ui/components/see-check-in/see-check-in.vue'

const week = [
  { label: '周一', isChecked: true },
  { label: '周二', isChecked: true },
  { label: '周三', isToday: true, reward: '+3' },
  { reward: '+4' }
]

describe('SeeCheckIn', () => {
  it('renders title, streak, days, rewards and fallback day labels', () => {
    const wrapper = mount(SeeCheckIn, { props: { streak: 2, days: week, tip: '连续签到有礼' } })
    expect(wrapper.find('.see-check-in__title').text().length).toBeGreaterThan(0)
    expect(wrapper.find('.see-check-in__streak').text()).toContain('2')
    const days = wrapper.findAll('.see-check-in__day')
    expect(days).toHaveLength(4)
    expect(days[0].classes()).toContain('see-check-in__day--checked')
    expect(days[0].find('.see-check-in__dot-text').text()).toBe('✓')
    expect(days[2].classes()).toContain('see-check-in__day--today')
    expect(days[2].find('.see-check-in__dot-text').text()).toBe('+3')
    expect(days[3].find('.see-check-in__label').text()).toContain('4')
    expect(wrapper.find('.see-check-in__tip').text()).toBe('连续签到有礼')
    expect((wrapper.vm as any).streak).toBe(2)
    expect((wrapper.vm as any).checkedCount).toBe(2)
  })

  it('check-in button emits onCheckIn; checked today shows checked state and blocks emit', async () => {
    const wrapper = mount(SeeCheckIn, { props: { buttonText: '立即签到' } })
    expect(wrapper.find('.see-check-in__button-text').text()).toBe('立即签到')
    await wrapper.find('.see-check-in__button').trigger('tap')
    expect(wrapper.emitted('onCheckIn')).toHaveLength(1)
    const done = mount(SeeCheckIn, { props: { isCheckedToday: true, checkedText: '明天再来' } })
    expect(done.find('.see-check-in__button').classes()).toContain('see-check-in__button--checked')
    expect(done.find('.see-check-in__button-text').text()).toBe('明天再来')
    expect((done.vm as any).buttonLabel).toBe('明天再来')
    await done.find('.see-check-in__button').trigger('tap')
    expect(done.emitted('onCheckIn')).toBeUndefined()
  })

  it('day click emits index; disabled blocks button and day clicks', async () => {
    const wrapper = mount(SeeCheckIn, { props: { days: week } })
    await wrapper.findAll('.see-check-in__day')[2].trigger('tap')
    expect(wrapper.emitted('onDayClick')).toEqual([[2]])
    const disabled = mount(SeeCheckIn, { props: { days: week, isDisabled: true, ariaLabel: '签到卡片' } })
    expect(disabled.classes()).toContain('see-check-in--disabled')
    expect(disabled.attributes('aria-label')).toBe('签到卡片')
    await disabled.find('.see-check-in__button').trigger('tap')
    await disabled.findAll('.see-check-in__day')[1].trigger('tap')
    expect(disabled.emitted('onCheckIn')).toBeUndefined()
    expect(disabled.emitted('onDayClick')).toBeUndefined()
  })

  it('invalid streak and days fall back safely; custom title', () => {
    const wrapper = mount(SeeCheckIn, { props: { title: '签到领积分', streak: -3 as any, days: null as any } })
    expect(wrapper.find('.see-check-in__title').text()).toBe('签到领积分')
    expect((wrapper.vm as any).streak).toBe(0)
    expect(wrapper.find('.see-check-in__days').exists()).toBe(false)
    expect(wrapper.find('.see-check-in__tip').exists()).toBe(false)
  })
})
