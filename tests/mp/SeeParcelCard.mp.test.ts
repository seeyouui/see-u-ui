import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeParcelCard from '../../uni_modules/see-u-ui/components/see-parcel-card/see-parcel-card.vue'

describe('SeeParcelCard (MP-WEIXIN)', () => {
  it('renders arrived show-code and pickup buttons', async () => {
    const wrapper = mount(SeeParcelCard, {
      props: {
        courier: 'MP 顺丰速运',
        trackingNo: 'SF1',
        pickupCode: '8-2-1605',
        location: '1 号楼大厅 A 柜 12 格',
        recipient: '张三',
        arrivalTime: '2026-12-25 10:20',
        status: 'arrived'
      }
    })
    expect((wrapper.vm as any).status).toBe('arrived')
    expect(wrapper.find('.see-parcel-card__status').text()).toBe('待取件')
    expect(wrapper.find('.see-parcel-card__pickup-code').text()).toBe('8-2-1605')
    expect(wrapper.find('.see-parcel-card__recipient .see-parcel-card__meta-text').text()).toBe('张三')
    const buttons = wrapper.findAll('.see-parcel-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['出示取件码', '取件'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onShowCode')).toEqual([['arrived']])
    expect(wrapper.emitted('onPickup')).toEqual([['arrived']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('shows track in transit, detail when finished, copies and blocks when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeParcelCard, { props: { courier: 'MP 中通快递', trackingNo: 'ZT2', status: 'inTransit' } })
    expect(wrapper.find('.see-parcel-card__status').text()).toBe('运输中')
    let buttons = wrapper.findAll('.see-parcel-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看物流'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onTrack')).toEqual([['inTransit']])
    await wrapper.setProps({ status: 'overdue' })
    expect(wrapper.find('.see-parcel-card__status').text()).toBe('已逾期')
    buttons = wrapper.findAll('.see-parcel-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['出示取件码', '取件'])
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onPickup')).toEqual([['overdue']])
    await wrapper.setProps({ status: 'pickedUp' })
    expect(wrapper.find('.see-parcel-card__status').text()).toBe('已取件')
    await wrapper.find('.see-parcel-card__button').trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['pickedUp']])
    await wrapper.find('.see-parcel-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['ZT2']])
    await wrapper.setProps({ status: 'returned' })
    expect(wrapper.find('.see-parcel-card__status').text()).toBe('已退回')
    await wrapper.setProps({ status: 'arrived', isDisabled: true })
    await wrapper.findAll('.see-parcel-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onPickup')).toEqual([['overdue']])
    expect(wrapper.find('.see-parcel-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
