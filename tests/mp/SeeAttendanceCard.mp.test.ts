import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeAttendanceCard from '../../uni_modules/see-u-ui/components/see-attendance-card/see-attendance-card.vue'

describe('SeeAttendanceCard (MP-WEIXIN)', () => {
  it('renders pending clock in then clock out', async () => {
    const wrapper = mount(SeeAttendanceCard, {
      props: { title: 'MP 12-25 周五 · 早班', location: '总部大楼 · Wi-Fi', status: 'pending' }
    })
    expect((wrapper.vm as any).status).toBe('pending')
    expect(wrapper.find('.see-attendance-card__status').text()).toBe('待打卡')
    expect(wrapper.findAll('.see-attendance-card__time-text').map((n) => n.text())).toEqual(['-', '-'])
    expect(wrapper.findAll('.see-attendance-card__button').map((b) => b.text())).toEqual(['上班打卡'])
    await wrapper.find('.see-attendance-card__button').trigger('tap')
    expect(wrapper.emitted('onClockIn')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ clockInTime: '08:58' })
    expect(wrapper.findAll('.see-attendance-card__button').map((b) => b.text())).toEqual(['下班打卡'])
    await wrapper.find('.see-attendance-card__button').trigger('tap')
    expect(wrapper.emitted('onClockOut')).toEqual([[]])
    wrapper.unmount()
  })

  it('shows supplement and appeal for late, detail for leave and blocks actions when disabled', async () => {
    const wrapper = mount(SeeAttendanceCard, {
      props: { title: 'MP 12-24 周四', clockInTime: '09:26', clockOutTime: '18:05', status: 'late' }
    })
    expect(wrapper.find('.see-attendance-card__status').text()).toBe('迟到')
    const buttons = wrapper.findAll('.see-attendance-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['补卡', '申诉'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onSupplement')).toEqual([['late']])
    expect(wrapper.emitted('onAppeal')).toEqual([['late']])
    await wrapper.setProps({ status: 'leave' })
    expect(wrapper.find('.see-attendance-card__status').text()).toBe('请假')
    await wrapper.find('.see-attendance-card__button').trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['leave']])
    await wrapper.setProps({ status: 'pending', clockInTime: '', isDisabled: true })
    await wrapper.find('.see-attendance-card__button').trigger('tap')
    expect(wrapper.emitted('onClockIn')).toBeUndefined()
    wrapper.unmount()
  })
})
