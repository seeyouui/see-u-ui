import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeLeaveCard from '../../uni_modules/see-u-ui/components/see-leave-card/see-leave-card.vue'

describe('SeeLeaveCard (MP-WEIXIN)', () => {
  it('renders pending withdraw for applicant and approve/reject for approver', async () => {
    const wrapper = mount(SeeLeaveCard, {
      props: {
        title: 'MP 年假',
        leaveNo: 'QJ1',
        startTime: '2026-12-28 09:00',
        endTime: '2026-12-29 18:00',
        duration: '2 天',
        status: 'pending'
      }
    })
    expect((wrapper.vm as any).status).toBe('pending')
    expect(wrapper.find('.see-leave-card__status').text()).toBe('待审批')
    expect(wrapper.find('.see-leave-card__duration-text').text()).toBe('2 天')
    expect(wrapper.findAll('.see-leave-card__button').map((b) => b.text())).toEqual(['撤销'])
    await wrapper.find('.see-leave-card__button').trigger('tap')
    expect(wrapper.emitted('onWithdraw')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ isApprover: true })
    const buttons = wrapper.findAll('.see-leave-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['驳回', '同意'])
    await buttons[1].trigger('tap')
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onApprove')).toEqual([[]])
    expect(wrapper.emitted('onReject')).toEqual([[]])
    wrapper.unmount()
  })

  it('shows detail for approved, copies leave no and blocks actions when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeLeaveCard, { props: { title: 'MP 事假', leaveNo: 'QJ2', status: 'approved' } })
    expect(wrapper.find('.see-leave-card__status').text()).toBe('已通过')
    await wrapper.find('.see-leave-card__button').trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['approved']])
    await wrapper.find('.see-leave-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['QJ2']])
    await wrapper.setProps({ status: 'pending', isDisabled: true })
    await wrapper.find('.see-leave-card__button').trigger('tap')
    expect(wrapper.emitted('onWithdraw')).toBeUndefined()
    expect(wrapper.find('.see-leave-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
