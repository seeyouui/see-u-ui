import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeVehicleCard from '../../uni_modules/see-u-ui/components/see-vehicle-card/see-vehicle-card.vue'

describe('SeeVehicleCard (MP-WEIXIN)', () => {
  it('renders available reserve button', async () => {
    const wrapper = mount(SeeVehicleCard, {
      props: {
        name: 'MP 凯美瑞',
        plateNo: '沪A1',
        driver: '张三',
        mileage: 32580,
        energyLevel: 68,
        inspectionExpiry: '2027-03-18',
        status: 'available'
      }
    })
    expect((wrapper.vm as any).status).toBe('available')
    expect(wrapper.find('.see-vehicle-card__status').text()).toBe('可预约')
    expect(wrapper.find('.see-vehicle-card__driver .see-vehicle-card__meta-text').text()).toBe('张三')
    expect(wrapper.find('.see-vehicle-card__mileage .see-vehicle-card__meta-text').text()).toBe('32,580 km')
    expect(wrapper.find('.see-vehicle-card__energy-text').text()).toBe('68%')
    const buttons = wrapper.findAll('.see-vehicle-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['预约用车'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onReserve')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('shows report and return when in use, cancel when reserved, detail otherwise, copies and blocks when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeVehicleCard, {
      props: { name: 'MP 汉 EV', plateNo: '沪A2', energyLevel: 42, energyType: 'battery', status: 'inUse' }
    })
    expect(wrapper.find('.see-vehicle-card__status').text()).toBe('使用中')
    expect(wrapper.find('.see-vehicle-card__energy-row .see-vehicle-card__label').text()).toBe('电量')
    let buttons = wrapper.findAll('.see-vehicle-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['上报异常', '还车'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onReport')).toEqual([['inUse']])
    expect(wrapper.emitted('onReturn')).toEqual([['inUse']])
    await wrapper.setProps({ status: 'reserved' })
    expect(wrapper.find('.see-vehicle-card__status').text()).toBe('已预约')
    buttons = wrapper.findAll('.see-vehicle-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['取消预约'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onCancel')).toEqual([['reserved']])
    await wrapper.setProps({ status: 'maintenance' })
    expect(wrapper.find('.see-vehicle-card__status').text()).toBe('维修中')
    await wrapper.find('.see-vehicle-card__button').trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['maintenance']])
    await wrapper.find('.see-vehicle-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['沪A2']])
    await wrapper.setProps({ status: 'offline' })
    expect(wrapper.find('.see-vehicle-card__status').text()).toBe('离线')
    await wrapper.setProps({ status: 'available', isDisabled: true })
    await wrapper.find('.see-vehicle-card__button').trigger('tap')
    expect(wrapper.emitted('onReserve')).toBeUndefined()
    expect(wrapper.find('.see-vehicle-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
