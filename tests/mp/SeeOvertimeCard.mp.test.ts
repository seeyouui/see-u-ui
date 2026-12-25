import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeOvertimeCard from '../../uni_modules/see-u-ui/components/see-overtime-card/see-overtime-card.vue'

describe('SeeOvertimeCard (MP-WEIXIN)', () => {
  it('renders pending applicant withdraw button', async () => {
    const wrapper = mount(SeeOvertimeCard, {
      props: {
        title: 'MP 周末加班',
        overtimeNo: 'JB1',
        applicant: '张三',
        startTime: '2026-12-26 09:00',
        endTime: '2026-12-26 18:00',
        hours: 8,
        compensation: 'compOff',
        reason: '版本上线支持',
        status: 'pending'
      }
    })
    expect((wrapper.vm as any).status).toBe('pending')
    expect(wrapper.find('.see-overtime-card__status').text()).toBe('待审批')
    expect(wrapper.find('.see-overtime-card__duration-text').text()).toBe('8 小时')
    expect(wrapper.find('.see-overtime-card__compensation-text').text()).toBe('调休')
    expect(wrapper.find('.see-overtime-card__applicant .see-overtime-card__meta-text').text()).toBe('张三')
    const buttons = wrapper.findAll('.see-overtime-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['撤销'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onWithdraw')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('shows approver buttons, detail when finished, copies and blocks when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeOvertimeCard, {
      props: { title: 'MP 工作日加班', overtimeNo: 'JB2', compensation: 'pay', status: 'pending', isApprover: true }
    })
    expect(wrapper.find('.see-overtime-card__compensation-text').text()).toBe('加班费')
    let buttons = wrapper.findAll('.see-overtime-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['驳回', '同意'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onReject')).toHaveLength(1)
    expect(wrapper.emitted('onApprove')).toHaveLength(1)
    await wrapper.setProps({ status: 'approved' })
    expect(wrapper.find('.see-overtime-card__status').text()).toBe('已通过')
    buttons = wrapper.findAll('.see-overtime-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['approved']])
    await wrapper.find('.see-overtime-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['JB2']])
    await wrapper.setProps({ status: 'rejected' })
    expect(wrapper.find('.see-overtime-card__status').text()).toBe('已驳回')
    await wrapper.setProps({ status: 'canceled' })
    expect(wrapper.find('.see-overtime-card__status').text()).toBe('已撤销')
    await wrapper.setProps({ status: 'pending', isDisabled: true })
    await wrapper.findAll('.see-overtime-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onApprove')).toHaveLength(1)
    expect(wrapper.find('.see-overtime-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
