import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeApprovalCard from '../../uni_modules/see-u-ui/components/see-approval-card/see-approval-card.vue'

describe('SeeApprovalCard (MP-WEIXIN)', () => {
  it('renders pending actions and handles approve and reject taps', async () => {
    const wrapper = mount(SeeApprovalCard, {
      props: { title: 'MP 审批', approvalNo: 'SP1', amount: '1280.5', status: 'pending' }
    })
    expect((wrapper.vm as any).status).toBe('pending')
    expect(wrapper.find('.see-approval-card__amount').text()).toBe('¥1280.50')
    expect(wrapper.find('.see-approval-card__status').text()).toBe('待审批')
    const buttons = wrapper.findAll('.see-approval-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['驳回', '同意'])
    await buttons[1].trigger('tap')
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onApprove')).toEqual([[]])
    expect(wrapper.emitted('onReject')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('shows detail for approved, copies approval no and blocks actions when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeApprovalCard, { props: { title: 'MP 审批', approvalNo: 'SP2', amount: -1, status: 'approved' } })
    expect((wrapper.vm as any).amount).toBe(0)
    expect(wrapper.find('.see-approval-card__amount').exists()).toBe(false)
    await wrapper.find('.see-approval-card__button').trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['approved']])
    await wrapper.find('.see-approval-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['SP2']])
    await wrapper.setProps({ status: 'pending', isDisabled: true })
    const buttons = wrapper.findAll('.see-approval-card__button')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onApprove')).toBeUndefined()
    wrapper.unmount()
  })
})
