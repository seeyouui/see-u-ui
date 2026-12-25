import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeMeetingCard from '../../uni_modules/see-u-ui/components/see-meeting-card/see-meeting-card.vue'

describe('SeeMeetingCard (MP-WEIXIN)', () => {
  it('renders upcoming cancel and check-in, ongoing join for online meeting', async () => {
    const wrapper = mount(SeeMeetingCard, {
      props: {
        title: 'MP 产品周会',
        meetingNo: 'M1',
        startTime: '12-28 10:00',
        endTime: '12-28 11:00',
        duration: '1 小时',
        location: '3F 会议室 A',
        attendeeCount: 8,
        status: 'upcoming'
      }
    })
    expect((wrapper.vm as any).status).toBe('upcoming')
    expect(wrapper.find('.see-meeting-card__status').text()).toBe('未开始')
    expect(wrapper.findAll('.see-meeting-card__meta-text').at(-1)?.text()).toBe('8 人')
    const buttons = wrapper.findAll('.see-meeting-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['取消会议', '签到'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onCancel')).toEqual([[]])
    expect(wrapper.emitted('onJoin')).toEqual([['upcoming']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ status: 'ongoing', isOnline: true })
    expect(wrapper.find('.see-meeting-card__status').text()).toBe('进行中')
    const ob = wrapper.findAll('.see-meeting-card__button')
    expect(ob.map((b) => b.text())).toEqual(['加入会议'])
    await ob[0].trigger('tap')
    expect(wrapper.emitted('onJoin')).toHaveLength(2)
    wrapper.unmount()
  })

  it('shows detail for ended, copies meeting no and blocks actions when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeMeetingCard, { props: { title: 'MP 复盘会', meetingNo: 'M2', status: 'ended' } })
    expect(wrapper.find('.see-meeting-card__status').text()).toBe('已结束')
    await wrapper.find('.see-meeting-card__button').trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['ended']])
    await wrapper.find('.see-meeting-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['M2']])
    await wrapper.setProps({ status: 'upcoming', isDisabled: true })
    const buttons = wrapper.findAll('.see-meeting-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onCancel')).toBeUndefined()
    expect(wrapper.emitted('onJoin')).toBeUndefined()
    expect(wrapper.find('.see-meeting-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
