import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeMeetingCard from '../../uni_modules/see-u-ui/components/see-meeting-card/see-meeting-card.vue'

const base = {
  title: '产品周会',
  meetingNo: '812 3456 7890',
  organizer: '张三',
  startTime: '12-28 10:00',
  endTime: '12-28 11:00',
  duration: '1 小时',
  location: '3F 会议室 A',
  attendeeCount: 8,
  status: 'upcoming' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeMeetingCard', () => {
  it('renders title, meeting no, organizer, time, duration, location and attendees', () => {
    const wrapper = mount(SeeMeetingCard, { props: base })
    expect(wrapper.find('.see-meeting-card__title').text()).toBe('产品周会')
    expect(wrapper.find('.see-meeting-card__no').text()).toBe('Meeting ID 812 3456 7890')
    expect(wrapper.findAll('.see-meeting-card__time-text').map((n) => n.text())).toEqual(['12-28 10:00', '12-28 11:00'])
    expect(wrapper.find('.see-meeting-card__duration-text').text()).toBe('1 小时')
    expect(wrapper.findAll('.see-meeting-card__meta-text').map((n) => n.text())).toEqual(['张三', '3F 会议室 A', '8 people'])
    expect(wrapper.find('.see-meeting-card__online').exists()).toBe(false)
    expect(wrapper.classes()).toContain('see-meeting-card--upcoming')
    expect(wrapper.find('.see-meeting-card__status').text()).toBe('Upcoming')
    expect(wrapper.findAll('.see-meeting-card__button-text').map((n) => n.text())).toEqual(['Cancel', 'Check in'])
    expect((wrapper.vm as any).status).toBe('upcoming')
  })

  it('shows online label and handles attendee count edge cases', () => {
    const online = mount(SeeMeetingCard, { props: { ...base, isOnline: true, location: '' } })
    expect(online.find('.see-meeting-card__online').exists()).toBe(false)
    expect(online.findAll('.see-meeting-card__meta-text').map((n) => n.text())).toEqual(['张三', 'Online meeting', '8 people'])
    expect(online.findAll('.see-meeting-card__button-text').map((n) => n.text())).toEqual(['Cancel', 'Join'])
    const onlineRoom = mount(SeeMeetingCard, { props: { ...base, isOnline: true } })
    expect(onlineRoom.find('.see-meeting-card__online').text()).toBe('Online meeting')
    expect(onlineRoom.findAll('.see-meeting-card__meta-text').map((n) => n.text())).toEqual(['张三', '3F 会议室 A', '8 people'])
    const str = mount(SeeMeetingCard, { props: { ...base, attendeeCount: '12 人已确认' } })
    expect(str.findAll('.see-meeting-card__meta-text').at(-1)?.text()).toBe('12 人已确认')
    const frac = mount(SeeMeetingCard, { props: { ...base, attendeeCount: 3.7 } })
    expect(frac.findAll('.see-meeting-card__meta-text').at(-1)?.text()).toBe('3 people')
    const zero = mount(SeeMeetingCard, { props: { ...base, attendeeCount: 0 } })
    expect(zero.findAll('.see-meeting-card__meta-text').at(-1)?.text()).toBe('0 people')
    for (const bad of [-1, NaN, Infinity]) {
      const w = mount(SeeMeetingCard, { props: { ...base, attendeeCount: bad } })
      expect(w.findAll('.see-meeting-card__meta-text')).toHaveLength(2)
    }
    const empty = mount(SeeMeetingCard, { props: { title: '临时会议' } })
    expect(empty.find('.see-meeting-card__no-row').exists()).toBe(false)
    expect(empty.find('.see-meeting-card__time').exists()).toBe(false)
    expect(empty.findAll('.see-meeting-card__meta-row')).toHaveLength(0)
    const durationOnly = mount(SeeMeetingCard, { props: { title: '临时会议', duration: '30 min' } })
    expect(durationOnly.findAll('.see-meeting-card__time-text').map((n) => n.text())).toEqual(['-', '-'])
  })

  it('copies meeting no and emits onCopy on success only', async () => {
    const wrapper = mount(SeeMeetingCard, { props: base })
    await wrapper.find('.see-meeting-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('812 3456 7890')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['812 3456 7890']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeMeetingCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-meeting-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeMeetingCard, { props: { ...base, copyText: '复制会议号' } })
    expect(custom.find('.see-meeting-card__copy-text').text()).toBe('复制会议号')
  })

  it('upcoming shows cancel and join/check-in buttons', async () => {
    const wrapper = mount(SeeMeetingCard, { props: base })
    const buttons = wrapper.findAll('.see-meeting-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onCancel')).toEqual([[]])
    expect(wrapper.emitted('onJoin')).toEqual([['upcoming']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.cancel()
    vm.join()
    expect(wrapper.emitted('onCancel')).toHaveLength(2)
    expect(wrapper.emitted('onJoin')).toHaveLength(2)
    const custom = mount(SeeMeetingCard, { props: { ...base, cancelText: '取消预订', joinText: '进入' } })
    expect(custom.findAll('.see-meeting-card__button-text').map((n) => n.text())).toEqual(['取消预订', '进入'])
  })

  it('ongoing shows only join/check-in; ended and canceled show detail', async () => {
    const ongoing = mount(SeeMeetingCard, { props: { ...base, status: 'ongoing', isOnline: true } })
    expect(ongoing.find('.see-meeting-card__status').text()).toBe('Ongoing')
    const ob = ongoing.findAll('.see-meeting-card__button')
    expect(ob.map((b) => b.text())).toEqual(['Join'])
    await ob[0].trigger('tap')
    expect(ongoing.emitted('onJoin')).toEqual([['ongoing']])
    ;(ongoing.vm as any).cancel()
    expect(ongoing.emitted('onCancel')).toBeUndefined()
    for (const [status, label] of [
      ['ended', 'Ended'],
      ['canceled', 'Canceled']
    ] as const) {
      const w = mount(SeeMeetingCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-meeting-card--' + status)
      expect(w.find('.see-meeting-card__status').text()).toBe(label)
      const buttons = w.findAll('.see-meeting-card__button')
      expect(buttons.map((b) => b.text())).toEqual(['View details'])
      await buttons[0].trigger('tap')
      expect(w.emitted('onDetail')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      const vm = w.vm as any
      vm.join()
      vm.cancel()
      expect(w.emitted('onJoin')).toBeUndefined()
      expect(w.emitted('onCancel')).toBeUndefined()
    }
    const custom = mount(SeeMeetingCard, { props: { ...base, status: 'ended', detailText: '会议纪要' } })
    expect(custom.find('.see-meeting-card__button-text').text()).toBe('会议纪要')
  })

  it('unknown status falls back; hidden actions, disabled and aria label', async () => {
    const unknown = mount(SeeMeetingCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-meeting-card--upcoming')
    expect((unknown.vm as any).status).toBe('upcoming')
    const hidden = mount(SeeMeetingCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-meeting-card__footer').exists()).toBe(false)
    const wrapper = mount(SeeMeetingCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-meeting-card--disabled')
    expect(wrapper.find('.see-meeting-card__copy').exists()).toBe(false)
    const buttons = wrapper.findAll('.see-meeting-card__button')
    expect(buttons[0].attributes('aria-disabled')).toBe('true')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onCancel')).toBeUndefined()
    expect(wrapper.emitted('onJoin')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.join()
    vm.cancel()
    vm.copy()
    expect(wrapper.emitted('onJoin')).toBeUndefined()
    expect(wrapper.emitted('onCancel')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    const disabledEnded = mount(SeeMeetingCard, { props: { ...base, status: 'ended', isDisabled: true } })
    await disabledEnded.find('.see-meeting-card__button').trigger('tap')
    expect(disabledEnded.emitted('onDetail')).toBeUndefined()
    const aria = mount(SeeMeetingCard, { props: { ...base, ariaLabel: '我的会议' } })
    expect(aria.attributes('aria-label')).toBe('我的会议')
    const auto = mount(SeeMeetingCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Meeting 产品周会 812 3456 7890 Upcoming')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-meeting-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-meeting-card__copy').attributes('role')).toBe('button')
  })
})
