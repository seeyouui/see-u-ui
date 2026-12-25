import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeRentCard from '../../uni_modules/see-u-ui/components/see-rent-card/see-rent-card.vue'

describe('SeeRentCard (MP-WEIXIN)', () => {
  it('renders active rent card with detail and renew buttons and switches statuses', async () => {
    const wrapper = mount(SeeRentCard, {
      props: {
        title: 'MP 阳光花园 3 栋 1202',
        contractNo: 'HT2026120001',
        landlord: '王先生',
        rent: 6800,
        period: '2026-01-01 至 2026-12-31',
        dueDate: '2027-01-01',
        address: '科技园南路 88 号',
        status: 'active'
      }
    })
    expect((wrapper.vm as any).status).toBe('active')
    expect(wrapper.find('.see-rent-card__status').text()).toBe('履约中')
    expect(wrapper.find('.see-rent-card__no').text()).toBe('合同编号 HT2026120001')
    expect(wrapper.find('.see-rent-card__amount-text').text()).toBe('6800.00')
    expect(wrapper.find('.see-rent-card__amount-unit').text()).toBe('/月')
    let buttons = wrapper.findAll('.see-rent-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '续租'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['active']])
    expect(wrapper.emitted('onRenew')).toEqual([['active']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ status: 'dueSoon' })
    expect(wrapper.find('.see-rent-card__status').text()).toBe('即将到期')
    buttons = wrapper.findAll('.see-rent-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '缴纳租金'])
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onPay')).toEqual([['dueSoon']])
    await wrapper.setProps({ status: 'overdue' })
    expect(wrapper.find('.see-rent-card__status').text()).toBe('已逾期')
    buttons = wrapper.findAll('.see-rent-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '缴纳租金'])
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onPay')).toEqual([['dueSoon'], ['overdue']])
    await wrapper.setProps({ status: 'renewing' })
    expect(wrapper.find('.see-rent-card__status').text()).toBe('续租中')
    buttons = wrapper.findAll('.see-rent-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '续租'])
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onRenew')).toEqual([['active'], ['renewing']])
    await wrapper.setProps({ status: 'ended' })
    expect(wrapper.find('.see-rent-card__status').text()).toBe('已结束')
    buttons = wrapper.findAll('.see-rent-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['active'], ['ended']])
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    await wrapper.find('.see-rent-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['HT2026120001']])
    await wrapper.setProps({ isDisabled: true })
    await wrapper.find('.see-rent-card__button').trigger('tap')
    expect(wrapper.emitted('onDetail')).toHaveLength(2)
    expect(wrapper.find('.see-rent-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
