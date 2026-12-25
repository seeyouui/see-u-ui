import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeShiftCard from '../../uni_modules/see-u-ui/components/see-shift-card/see-shift-card.vue'

describe('SeeShiftCard (MP-WEIXIN)', () => {
  it('renders upcoming request-change and swap buttons', async () => {
    const wrapper = mount(SeeShiftCard, {
      props: {
        title: 'MP 早班',
        shiftCode: 'SH1',
        date: '2026-12-28',
        weekday: '周一',
        startTime: '08:00',
        endTime: '16:00',
        duration: '8 小时',
        location: '1F 前台',
        assignee: '张三',
        status: 'upcoming'
      }
    })
    expect((wrapper.vm as any).status).toBe('upcoming')
    expect(wrapper.find('.see-shift-card__status').text()).toBe('待上班')
    expect(wrapper.find('.see-shift-card__date .see-shift-card__meta-text').text()).toBe('2026-12-28 周一')
    expect(wrapper.find('.see-shift-card__assignee .see-shift-card__meta-text').text()).toBe('张三')
    const buttons = wrapper.findAll('.see-shift-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['申请调整', '换班'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onRequestChange')).toEqual([['upcoming']])
    expect(wrapper.emitted('onSwap')).toEqual([['upcoming']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('shows handoff and check-in on duty, detail when finished, copies and blocks when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeShiftCard, { props: { title: 'MP 夜班', shiftCode: 'SH2', status: 'onDuty' } })
    expect(wrapper.find('.see-shift-card__status').text()).toBe('值班中')
    let buttons = wrapper.findAll('.see-shift-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['交接', '签到'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onHandoff')).toEqual([['onDuty']])
    expect(wrapper.emitted('onCheckIn')).toEqual([['onDuty']])
    await wrapper.setProps({ status: 'completed' })
    expect(wrapper.find('.see-shift-card__status').text()).toBe('已完成')
    buttons = wrapper.findAll('.see-shift-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['completed']])
    await wrapper.find('.see-shift-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['SH2']])
    await wrapper.setProps({ status: 'swapped' })
    expect(wrapper.find('.see-shift-card__status').text()).toBe('已换班')
    await wrapper.setProps({ status: 'off' })
    expect(wrapper.find('.see-shift-card__status').text()).toBe('休息')
    await wrapper.setProps({ status: 'upcoming', isDisabled: true })
    await wrapper.findAll('.see-shift-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onSwap')).toBeUndefined()
    expect(wrapper.find('.see-shift-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
