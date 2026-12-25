import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeAttendanceCard from '../../uni_modules/see-u-ui/components/see-attendance-card/see-attendance-card.vue'

const base = {
  title: '12-25 周五 · 早班 09:00-18:00',
  location: '总部大楼 · Wi-Fi Office-5G',
  status: 'pending' as const
}

describe('SeeAttendanceCard', () => {
  it('renders title, location, clock times, duration and note', () => {
    const wrapper = mount(SeeAttendanceCard, {
      props: { ...base, clockInTime: '08:56', clockOutTime: '18:10', duration: '9 小时 14 分', note: '正常出勤', status: 'normal' }
    })
    expect(wrapper.find('.see-attendance-card__title').text()).toBe(base.title)
    expect(wrapper.find('.see-attendance-card__location-text').text()).toBe(base.location)
    expect(wrapper.findAll('.see-attendance-card__time-text').map((n) => n.text())).toEqual(['08:56', '18:10'])
    expect(wrapper.find('.see-attendance-card__duration-text').text()).toBe('9 小时 14 分')
    expect(wrapper.find('.see-attendance-card__note').text()).toBe('Note：正常出勤')
    expect(wrapper.classes()).toContain('see-attendance-card--normal')
    expect(wrapper.find('.see-attendance-card__status').text()).toBe('Normal')
    expect(wrapper.findAll('.see-attendance-card__button-text').map((n) => n.text())).toEqual(['View details'])
    expect((wrapper.vm as any).status).toBe('normal')
  })

  it('hides optional fields and shows placeholders for missing clock times', () => {
    const wrapper = mount(SeeAttendanceCard, { props: { title: '12-26 周六' } })
    expect(wrapper.find('.see-attendance-card__location').exists()).toBe(false)
    expect(wrapper.find('.see-attendance-card__note').exists()).toBe(false)
    expect(wrapper.findAll('.see-attendance-card__time-text').map((n) => n.text())).toEqual(['-', '-'])
    expect(wrapper.find('.see-attendance-card__duration-text').text()).toBe('')
  })

  it('pending shows clock in before clock-in and clock out after', async () => {
    const wrapper = mount(SeeAttendanceCard, { props: base })
    expect(wrapper.find('.see-attendance-card__status').text()).toBe('Pending')
    expect(wrapper.findAll('.see-attendance-card__button-text').map((n) => n.text())).toEqual(['Clock in'])
    await wrapper.find('.see-attendance-card__button').trigger('tap')
    expect(wrapper.emitted('onClockIn')).toEqual([[]])
    expect(wrapper.emitted('onClockOut')).toBeUndefined()
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.clockIn()
    vm.clockOut()
    vm.supplement()
    vm.appeal()
    expect(wrapper.emitted('onClockIn')).toHaveLength(2)
    expect(wrapper.emitted('onClockOut')).toBeUndefined()
    expect(wrapper.emitted('onSupplement')).toBeUndefined()
    expect(wrapper.emitted('onAppeal')).toBeUndefined()
    await wrapper.setProps({ clockInTime: '08:58' })
    expect(wrapper.findAll('.see-attendance-card__button-text').map((n) => n.text())).toEqual(['Clock out'])
    await wrapper.find('.see-attendance-card__button').trigger('tap')
    expect(wrapper.emitted('onClockOut')).toEqual([[]])
    vm.clockIn()
    vm.clockOut()
    expect(wrapper.emitted('onClockIn')).toHaveLength(2)
    expect(wrapper.emitted('onClockOut')).toHaveLength(2)
    const custom = mount(SeeAttendanceCard, { props: { ...base, clockInText: '签到' } })
    expect(custom.find('.see-attendance-card__button-text').text()).toBe('签到')
    const customOut = mount(SeeAttendanceCard, { props: { ...base, clockInTime: '09:00', clockOutText: '签退' } })
    expect(customOut.find('.see-attendance-card__button-text').text()).toBe('签退')
  })

  it('late, early and absent show supplement and appeal buttons', async () => {
    const labels: Record<string, string> = { late: 'Late', early: 'Early leave', absent: 'Absent' }
    for (const status of ['late', 'early', 'absent'] as const) {
      const w = mount(SeeAttendanceCard, { props: { ...base, clockInTime: '09:26', status } })
      expect(w.classes()).toContain('see-attendance-card--' + status)
      expect(w.find('.see-attendance-card__status').text()).toBe(labels[status])
      const buttons = w.findAll('.see-attendance-card__button')
      expect(buttons.map((b) => b.text())).toEqual(['Supplement', 'Appeal'])
      await buttons[0].trigger('tap')
      await buttons[1].trigger('tap')
      expect(w.emitted('onSupplement')).toEqual([[status]])
      expect(w.emitted('onAppeal')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      const vm = w.vm as any
      vm.supplement()
      vm.appeal()
      vm.clockIn()
      vm.clockOut()
      expect(w.emitted('onSupplement')).toHaveLength(2)
      expect(w.emitted('onAppeal')).toHaveLength(2)
      expect(w.emitted('onClockIn')).toBeUndefined()
      expect(w.emitted('onClockOut')).toBeUndefined()
    }
    const late = mount(SeeAttendanceCard, { props: { ...base, clockInTime: '09:26', status: 'late' } })
    expect(late.find('.see-attendance-card__time-text--late').text()).toBe('09:26')
    const early = mount(SeeAttendanceCard, { props: { ...base, clockOutTime: '17:10', status: 'early' } })
    expect(early.find('.see-attendance-card__time-text--early').text()).toBe('17:10')
    const custom = mount(SeeAttendanceCard, { props: { ...base, status: 'absent', supplementText: '补签', appealText: '异常申诉' } })
    expect(custom.findAll('.see-attendance-card__button-text').map((n) => n.text())).toEqual(['补签', '异常申诉'])
  })

  it('normal and leave show detail button with status', async () => {
    for (const [status, label] of [
      ['normal', 'Normal'],
      ['leave', 'On leave']
    ] as const) {
      const w = mount(SeeAttendanceCard, { props: { ...base, status } })
      expect(w.find('.see-attendance-card__status').text()).toBe(label)
      const buttons = w.findAll('.see-attendance-card__button')
      expect(buttons.map((b) => b.text())).toEqual(['View details'])
      await buttons[0].trigger('tap')
      expect(w.emitted('onDetail')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      const vm = w.vm as any
      vm.clockIn()
      vm.clockOut()
      vm.supplement()
      vm.appeal()
      expect(w.emitted('onClockIn')).toBeUndefined()
      expect(w.emitted('onClockOut')).toBeUndefined()
      expect(w.emitted('onSupplement')).toBeUndefined()
      expect(w.emitted('onAppeal')).toBeUndefined()
    }
    const custom = mount(SeeAttendanceCard, { props: { ...base, status: 'leave', detailText: '请假详情' } })
    expect(custom.find('.see-attendance-card__button-text').text()).toBe('请假详情')
  })

  it('unknown status falls back; hidden actions, disabled and aria label', async () => {
    const unknown = mount(SeeAttendanceCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-attendance-card--pending')
    expect((unknown.vm as any).status).toBe('pending')
    const hidden = mount(SeeAttendanceCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-attendance-card__footer').exists()).toBe(false)
    const wrapper = mount(SeeAttendanceCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-attendance-card--disabled')
    const button = wrapper.find('.see-attendance-card__button')
    expect(button.attributes('aria-disabled')).toBe('true')
    await button.trigger('tap')
    expect(wrapper.emitted('onClockIn')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).clockIn()
    expect(wrapper.emitted('onClockIn')).toBeUndefined()
    const disabledOut = mount(SeeAttendanceCard, { props: { ...base, clockInTime: '09:00', isDisabled: true } })
    await disabledOut.find('.see-attendance-card__button').trigger('tap')
    ;(disabledOut.vm as any).clockOut()
    expect(disabledOut.emitted('onClockOut')).toBeUndefined()
    const disabledLate = mount(SeeAttendanceCard, { props: { ...base, status: 'late', isDisabled: true } })
    const lb = disabledLate.findAll('.see-attendance-card__button')
    await lb[0].trigger('tap')
    await lb[1].trigger('tap')
    expect(disabledLate.emitted('onSupplement')).toBeUndefined()
    expect(disabledLate.emitted('onAppeal')).toBeUndefined()
    const disabledNormal = mount(SeeAttendanceCard, { props: { ...base, status: 'normal', isDisabled: true } })
    await disabledNormal.find('.see-attendance-card__button').trigger('tap')
    expect(disabledNormal.emitted('onDetail')).toBeUndefined()
    const aria = mount(SeeAttendanceCard, { props: { ...base, ariaLabel: '今日考勤' } })
    expect(aria.attributes('aria-label')).toBe('今日考勤')
    const auto = mount(SeeAttendanceCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Attendance ' + base.title + ' Pending')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-attendance-card__button').attributes('role')).toBe('button')
  })
})
