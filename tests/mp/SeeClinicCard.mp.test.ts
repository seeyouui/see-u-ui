import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeClinicCard from '../../uni_modules/see-u-ui/components/see-clinic-card/see-clinic-card.vue'

describe('SeeClinicCard (MP-WEIXIN)', () => {
  it('renders booked appointment with cancel and check-in buttons', async () => {
    const wrapper = mount(SeeClinicCard, {
      props: {
        hospital: 'MP 市第一人民医院',
        department: '心血管内科',
        doctorName: '王医生',
        doctorTitle: '主任医师',
        queueNo: 'A012',
        patientName: '张三',
        appointmentTime: '2026-12-26 09:30',
        room: '门诊楼 3F 305',
        fee: 25,
        status: 'booked'
      }
    })
    expect((wrapper.vm as any).status).toBe('booked')
    expect(wrapper.find('.see-clinic-card__status').text()).toBe('已预约')
    expect(wrapper.find('.see-clinic-card__no').text()).toBe('就诊号 A012')
    expect(wrapper.find('.see-clinic-card__fee-text').text()).toBe('¥25.00')
    let buttons = wrapper.findAll('.see-clinic-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['取消预约', '签到'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onCancel')).toEqual([['booked']])
    expect(wrapper.emitted('onCheckIn')).toEqual([['booked']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ status: 'waiting' })
    expect(wrapper.find('.see-clinic-card__status').text()).toBe('候诊中')
    buttons = wrapper.findAll('.see-clinic-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看排队'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onViewQueue')).toEqual([['waiting']])
    await wrapper.setProps({ status: 'inProgress' })
    expect(wrapper.find('.see-clinic-card__status').text()).toBe('就诊中')
    expect(wrapper.findAll('.see-clinic-card__button').map((b) => b.text())).toEqual(['查看详情'])
    await wrapper.find('.see-clinic-card__button').trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['inProgress']])
    wrapper.unmount()
  })

  it('shows completed, canceled and missed actions, copies and blocks when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeClinicCard, {
      props: { hospital: 'MP 市中医院', queueNo: 'B007', fee: '12.5', status: 'completed' }
    })
    expect(wrapper.find('.see-clinic-card__status').text()).toBe('已完成')
    expect(wrapper.find('.see-clinic-card__fee-text').text()).toBe('¥12.50')
    let buttons = wrapper.findAll('.see-clinic-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['重新预约', '查看报告'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onRebook')).toEqual([['completed']])
    expect(wrapper.emitted('onReport')).toEqual([['completed']])
    await wrapper.setProps({ status: 'canceled' })
    expect(wrapper.find('.see-clinic-card__status').text()).toBe('已取消')
    buttons = wrapper.findAll('.see-clinic-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '重新预约'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['canceled']])
    expect(wrapper.emitted('onRebook')).toEqual([['completed'], ['canceled']])
    await wrapper.setProps({ status: 'missed' })
    expect(wrapper.find('.see-clinic-card__status').text()).toBe('已过号')
    buttons = wrapper.findAll('.see-clinic-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '重新预约'])
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onRebook')).toEqual([['completed'], ['canceled'], ['missed']])
    await wrapper.find('.see-clinic-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['B007']])
    await wrapper.setProps({ isDisabled: true })
    await wrapper.findAll('.see-clinic-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onRebook')).toHaveLength(3)
    expect(wrapper.find('.see-clinic-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
