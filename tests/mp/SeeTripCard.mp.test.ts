import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTripCard from '../../uni_modules/see-u-ui/components/see-trip-card/see-trip-card.vue'

describe('SeeTripCard (MP-WEIXIN)', () => {
  it('renders pending withdraw for applicant and approve/reject for approver', async () => {
    const wrapper = mount(SeeTripCard, {
      props: {
        title: 'MP 上海出差',
        tripNo: 'CC1',
        departure: '北京',
        destination: '上海',
        startDate: '2026-12-28',
        endDate: '2026-12-30',
        duration: '3 天',
        status: 'pending'
      }
    })
    expect((wrapper.vm as any).status).toBe('pending')
    expect(wrapper.find('.see-trip-card__status').text()).toBe('待审批')
    expect(wrapper.findAll('.see-trip-card__city-text').map((n) => n.text())).toEqual(['北京', '上海'])
    expect(wrapper.find('.see-trip-card__duration-text').text()).toBe('3 天')
    expect(wrapper.findAll('.see-trip-card__button').map((b) => b.text())).toEqual(['撤销'])
    await wrapper.find('.see-trip-card__button').trigger('tap')
    expect(wrapper.emitted('onWithdraw')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ isApprover: true })
    const buttons = wrapper.findAll('.see-trip-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['驳回', '同意'])
    await buttons[1].trigger('tap')
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onApprove')).toEqual([[]])
    expect(wrapper.emitted('onReject')).toEqual([[]])
    wrapper.unmount()
  })

  it('shows detail for ongoing, copies trip no and blocks actions when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeTripCard, { props: { title: 'MP 出差', tripNo: 'CC2', status: 'ongoing' } })
    expect(wrapper.find('.see-trip-card__status').text()).toBe('出差中')
    await wrapper.find('.see-trip-card__button').trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['ongoing']])
    await wrapper.find('.see-trip-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['CC2']])
    await wrapper.setProps({ status: 'completed' })
    expect(wrapper.find('.see-trip-card__status').text()).toBe('已完成')
    await wrapper.setProps({ status: 'pending', isDisabled: true })
    await wrapper.find('.see-trip-card__button').trigger('tap')
    expect(wrapper.emitted('onWithdraw')).toBeUndefined()
    expect(wrapper.find('.see-trip-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
