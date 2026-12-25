import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeAssetCard from '../../uni_modules/see-u-ui/components/see-asset-card/see-asset-card.vue'

describe('SeeAssetCard (MP-WEIXIN)', () => {
  it('renders in-use repair and return buttons', async () => {
    const wrapper = mount(SeeAssetCard, {
      props: {
        name: 'MP 笔记本',
        assetCode: 'ZC1',
        category: '电子设备',
        model: 'M4 Pro',
        custodian: '张三',
        department: '研发部',
        location: '总部大楼 3F-A12',
        value: 16999,
        status: 'inUse'
      }
    })
    expect((wrapper.vm as any).status).toBe('inUse')
    expect(wrapper.find('.see-asset-card__status').text()).toBe('使用中')
    expect(wrapper.find('.see-asset-card__custodian .see-asset-card__meta-text').text()).toBe('张三')
    expect(wrapper.find('.see-asset-card__value-text').text()).toBe('¥16,999.00')
    const buttons = wrapper.findAll('.see-asset-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['报修', '归还'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onRepair')).toEqual([['inUse']])
    expect(wrapper.emitted('onReturn')).toEqual([['inUse']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('shows borrow and claim when idle, detail when unavailable, copies and blocks when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeAssetCard, { props: { name: 'MP 投影仪', assetCode: 'ZC2', status: 'idle' } })
    expect(wrapper.find('.see-asset-card__status').text()).toBe('闲置')
    let buttons = wrapper.findAll('.see-asset-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['借用', '领用'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onBorrow')).toEqual([[]])
    expect(wrapper.emitted('onClaim')).toEqual([[]])
    await wrapper.setProps({ status: 'lentOut' })
    expect(wrapper.find('.see-asset-card__status').text()).toBe('已借出')
    buttons = wrapper.findAll('.see-asset-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['报修', '归还'])
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onReturn')).toEqual([['lentOut']])
    await wrapper.setProps({ status: 'maintenance' })
    expect(wrapper.find('.see-asset-card__status').text()).toBe('维修中')
    await wrapper.find('.see-asset-card__button').trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['maintenance']])
    await wrapper.find('.see-asset-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['ZC2']])
    await wrapper.setProps({ status: 'scrapped' })
    expect(wrapper.find('.see-asset-card__status').text()).toBe('已报废')
    await wrapper.setProps({ status: 'idle', isDisabled: true })
    await wrapper.findAll('.see-asset-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onClaim')).toEqual([[]])
    expect(wrapper.find('.see-asset-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
