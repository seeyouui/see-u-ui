import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeVisitorCard from '../../uni_modules/see-u-ui/components/see-visitor-card/see-visitor-card.vue'

describe('SeeVisitorCard (MP-WEIXIN)', () => {
  it('renders pending cancel for visitor and approve/reject for approver', async () => {
    const wrapper = mount(SeeVisitorCard, {
      props: {
        visitorName: 'MP 张三',
        company: '示例科技',
        visitNo: 'FK1',
        host: '李四',
        visitTime: '2026-12-26 10:00',
        location: '总部大楼 · 东门',
        status: 'pending'
      }
    })
    expect((wrapper.vm as any).status).toBe('pending')
    expect(wrapper.find('.see-visitor-card__status').text()).toBe('待审批')
    expect(wrapper.find('.see-visitor-card__host .see-visitor-card__meta-text').text()).toBe('李四')
    expect(wrapper.findAll('.see-visitor-card__button').map((b) => b.text())).toEqual(['取消预约'])
    await wrapper.find('.see-visitor-card__button').trigger('tap')
    expect(wrapper.emitted('onCancel')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ isApprover: true })
    const buttons = wrapper.findAll('.see-visitor-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['驳回', '同意'])
    await buttons[1].trigger('tap')
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onApprove')).toEqual([[]])
    expect(wrapper.emitted('onReject')).toEqual([[]])
    wrapper.unmount()
  })

  it('shows pass and check-in when approved, detail when checked in, copies visit no and blocks when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeVisitorCard, { props: { visitorName: 'MP 王五', visitNo: 'FK2', status: 'approved' } })
    expect(wrapper.find('.see-visitor-card__status').text()).toBe('已通过')
    const buttons = wrapper.findAll('.see-visitor-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['出示通行证', '签到'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onShowPass')).toEqual([[]])
    expect(wrapper.emitted('onCheckIn')).toEqual([[]])
    await wrapper.setProps({ status: 'checkedIn' })
    expect(wrapper.find('.see-visitor-card__status').text()).toBe('已签到')
    await wrapper.find('.see-visitor-card__button').trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['checkedIn']])
    await wrapper.find('.see-visitor-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['FK2']])
    await wrapper.setProps({ status: 'expired' })
    expect(wrapper.find('.see-visitor-card__status').text()).toBe('已过期')
    await wrapper.setProps({ status: 'pending', isDisabled: true })
    await wrapper.find('.see-visitor-card__button').trigger('tap')
    expect(wrapper.emitted('onCancel')).toBeUndefined()
    expect(wrapper.find('.see-visitor-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
