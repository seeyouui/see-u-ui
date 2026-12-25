import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeVehicleCard from '../../uni_modules/see-u-ui/components/see-vehicle-card/see-vehicle-card.vue'

const base = {
  name: '丰田 凯美瑞 2.5G',
  plateNo: '沪A·D12345',
  driver: '张三',
  mileage: 32580,
  energyLevel: 68,
  inspectionExpiry: '2027-03-18',
  insuranceExpiry: '2027-01-05',
  status: 'available' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeVehicleCard', () => {
  it('renders name, plate, driver, mileage, energy and expiry dates', () => {
    const wrapper = mount(SeeVehicleCard, { props: base })
    expect(wrapper.find('.see-vehicle-card__name').text()).toBe('丰田 凯美瑞 2.5G')
    expect(wrapper.find('.see-vehicle-card__no').text()).toBe('Plate 沪A·D12345')
    expect(wrapper.find('.see-vehicle-card__driver .see-vehicle-card__meta-text').text()).toBe('张三')
    expect(wrapper.find('.see-vehicle-card__mileage .see-vehicle-card__meta-text').text()).toBe('32,580 km')
    expect(wrapper.find('.see-vehicle-card__energy-row .see-vehicle-card__label').text()).toBe('Fuel')
    expect(wrapper.find('.see-vehicle-card__energy-text').text()).toBe('68%')
    expect(wrapper.find('.see-vehicle-card__energy-fill').attributes('style')).toContain('width: 68%')
    expect(wrapper.find('.see-vehicle-card__energy-bar').attributes('aria-valuenow')).toBe('68')
    expect(wrapper.find('.see-vehicle-card__inspection-expiry .see-vehicle-card__meta-text').text()).toBe('2027-03-18')
    expect(wrapper.find('.see-vehicle-card__insurance-expiry .see-vehicle-card__meta-text').text()).toBe('2027-01-05')
    expect(wrapper.classes()).toContain('see-vehicle-card--available')
    expect(wrapper.find('.see-vehicle-card__status').text()).toBe('Available')
    expect(wrapper.findAll('.see-vehicle-card__button-text').map((n) => n.text())).toEqual(['Reserve'])
    expect((wrapper.vm as any).status).toBe('available')
  })

  it('hides optional fields when empty and formats mileage and energy variants', () => {
    const wrapper = mount(SeeVehicleCard, { props: { name: '车辆' } })
    expect(wrapper.find('.see-vehicle-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-vehicle-card__driver').exists()).toBe(false)
    expect(wrapper.find('.see-vehicle-card__mileage').exists()).toBe(false)
    expect(wrapper.find('.see-vehicle-card__energy-row').exists()).toBe(false)
    expect(wrapper.find('.see-vehicle-card__inspection-expiry').exists()).toBe(false)
    expect(wrapper.find('.see-vehicle-card__insurance-expiry').exists()).toBe(false)
    const str = mount(SeeVehicleCard, { props: { name: '车辆', mileage: '18,200.5', energyLevel: '42' } })
    expect(str.find('.see-vehicle-card__mileage .see-vehicle-card__meta-text').text()).toBe('18,200.5 km')
    expect(str.find('.see-vehicle-card__energy-text').text()).toBe('42%')
    const text = mount(SeeVehicleCard, { props: { name: '车辆', mileage: '未知', energyLevel: '充电中' } })
    expect(text.find('.see-vehicle-card__mileage .see-vehicle-card__meta-text').text()).toBe('未知')
    expect(text.find('.see-vehicle-card__energy-text').text()).toBe('充电中')
    expect(text.find('.see-vehicle-card__energy-bar').exists()).toBe(false)
    const zero = mount(SeeVehicleCard, { props: { name: '车辆', mileage: 0, energyLevel: 0 } })
    expect(zero.find('.see-vehicle-card__mileage .see-vehicle-card__meta-text').text()).toBe('0 km')
    expect(zero.find('.see-vehicle-card__energy-text').text()).toBe('0%')
    const high = mount(SeeVehicleCard, { props: { name: '车辆', energyLevel: 130 } })
    expect(high.find('.see-vehicle-card__energy-text').text()).toBe('100%')
    const low = mount(SeeVehicleCard, { props: { name: '车辆', energyLevel: -5 } })
    expect(low.find('.see-vehicle-card__energy-text').text()).toBe('0%')
    const battery = mount(SeeVehicleCard, { props: { name: '车辆', energyLevel: 15, energyType: 'battery' } })
    expect(battery.find('.see-vehicle-card__energy-row .see-vehicle-card__label').text()).toBe('Battery')
    expect(battery.find('.see-vehicle-card__energy-fill').classes()).toContain('see-vehicle-card__energy-fill--low')
    const badEnergy = mount(SeeVehicleCard, { props: { name: '车辆', energyLevel: 50, energyType: 'solar' as any } })
    expect(badEnergy.find('.see-vehicle-card__energy-row .see-vehicle-card__label').text()).toBe('Fuel')
    const invalid = mount(SeeVehicleCard, { props: { name: '车辆', status: 'unknown' as any } })
    expect(invalid.classes()).toContain('see-vehicle-card--available')
    expect((invalid.vm as any).status).toBe('available')
  })

  it('copies plate number and emits onCopy on success only', async () => {
    const wrapper = mount(SeeVehicleCard, { props: base })
    await wrapper.find('.see-vehicle-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('沪A·D12345')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['沪A·D12345']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeVehicleCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-vehicle-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeVehicleCard, { props: { ...base, copyText: '复制车牌' } })
    expect(custom.find('.see-vehicle-card__copy-text').text()).toBe('复制车牌')
  })

  it('available shows reserve button; card tap emits onClick', async () => {
    const wrapper = mount(SeeVehicleCard, { props: base })
    const buttons = wrapper.findAll('.see-vehicle-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Reserve'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onReserve')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.reserve()
    vm.returnVehicle()
    vm.report()
    vm.cancel()
    expect(wrapper.emitted('onReserve')).toHaveLength(2)
    expect(wrapper.emitted('onReturn')).toBeUndefined()
    expect(wrapper.emitted('onReport')).toBeUndefined()
    expect(wrapper.emitted('onCancel')).toBeUndefined()
    const custom = mount(SeeVehicleCard, { props: { ...base, reserveText: '立即预订' } })
    expect(custom.find('.see-vehicle-card__button-text').text()).toBe('立即预订')
  })

  it('in use shows report and return buttons with status', async () => {
    const wrapper = mount(SeeVehicleCard, { props: { ...base, status: 'inUse' } })
    expect(wrapper.classes()).toContain('see-vehicle-card--inUse')
    expect(wrapper.find('.see-vehicle-card__status').text()).toBe('In use')
    const buttons = wrapper.findAll('.see-vehicle-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Report issue', 'Return'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onReport')).toEqual([['inUse']])
    expect(wrapper.emitted('onReturn')).toEqual([['inUse']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.report()
    vm.returnVehicle()
    vm.reserve()
    vm.cancel()
    expect(wrapper.emitted('onReport')).toHaveLength(2)
    expect(wrapper.emitted('onReturn')).toHaveLength(2)
    expect(wrapper.emitted('onReserve')).toBeUndefined()
    expect(wrapper.emitted('onCancel')).toBeUndefined()
    const custom = mount(SeeVehicleCard, { props: { ...base, status: 'inUse', reportText: '报修', returnText: '交车' } })
    expect(custom.findAll('.see-vehicle-card__button-text').map((n) => n.text())).toEqual(['报修', '交车'])
  })

  it('reserved shows cancel button with status', async () => {
    const wrapper = mount(SeeVehicleCard, { props: { ...base, status: 'reserved' } })
    expect(wrapper.classes()).toContain('see-vehicle-card--reserved')
    expect(wrapper.find('.see-vehicle-card__status').text()).toBe('Reserved')
    const buttons = wrapper.findAll('.see-vehicle-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Cancel reservation'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onCancel')).toEqual([['reserved']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.cancel()
    vm.reserve()
    vm.returnVehicle()
    expect(wrapper.emitted('onCancel')).toHaveLength(2)
    expect(wrapper.emitted('onReserve')).toBeUndefined()
    expect(wrapper.emitted('onReturn')).toBeUndefined()
    const custom = mount(SeeVehicleCard, { props: { ...base, status: 'reserved', cancelText: '取消' } })
    expect(custom.find('.see-vehicle-card__button-text').text()).toBe('取消')
  })

  it('maintenance and offline show detail button with status', async () => {
    const statuses = ['maintenance', 'offline'] as const
    const labels = ['Maintenance', 'Offline']
    for (const [i, status] of statuses.entries()) {
      const w = mount(SeeVehicleCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-vehicle-card--' + status)
      expect(w.find('.see-vehicle-card__status').text()).toBe(labels[i])
      const buttons = w.findAll('.see-vehicle-card__button')
      expect(buttons.map((b) => b.text())).toEqual(['View details'])
      await buttons[0].trigger('tap')
      expect(w.emitted('onDetail')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      const vm = w.vm as any
      vm.reserve()
      vm.report()
      vm.returnVehicle()
      vm.cancel()
      expect(w.emitted('onReserve')).toBeUndefined()
      expect(w.emitted('onReport')).toBeUndefined()
      expect(w.emitted('onReturn')).toBeUndefined()
      expect(w.emitted('onCancel')).toBeUndefined()
    }
    const custom = mount(SeeVehicleCard, { props: { ...base, status: 'offline', detailText: '详情' } })
    expect(custom.find('.see-vehicle-card__button-text').text()).toBe('详情')
    const hidden = mount(SeeVehicleCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-vehicle-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    const wrapper = mount(SeeVehicleCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-vehicle-card--disabled')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.find('.see-vehicle-card__button').trigger('tap')
    ;(wrapper.vm as any).reserve()
    ;(wrapper.vm as any).copy()
    expect(wrapper.emitted('onReserve')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    expect(wrapper.find('.see-vehicle-card__copy').exists()).toBe(false)
    const du = mount(SeeVehicleCard, { props: { ...base, status: 'inUse', isDisabled: true } })
    const ub = du.findAll('.see-vehicle-card__button')
    await ub[0].trigger('tap')
    await ub[1].trigger('tap')
    ;(du.vm as any).report()
    ;(du.vm as any).returnVehicle()
    expect(du.emitted('onReport')).toBeUndefined()
    expect(du.emitted('onReturn')).toBeUndefined()
    const dr = mount(SeeVehicleCard, { props: { ...base, status: 'reserved', isDisabled: true } })
    await dr.find('.see-vehicle-card__button').trigger('tap')
    ;(dr.vm as any).cancel()
    expect(dr.emitted('onCancel')).toBeUndefined()
    const dm = mount(SeeVehicleCard, { props: { ...base, status: 'maintenance', isDisabled: true } })
    await dm.find('.see-vehicle-card__button').trigger('tap')
    expect(dm.emitted('onDetail')).toBeUndefined()
    const aria = mount(SeeVehicleCard, { props: { ...base, ariaLabel: '我的车辆' } })
    expect(aria.attributes('aria-label')).toBe('我的车辆')
    const auto = mount(SeeVehicleCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Vehicle 丰田 凯美瑞 2.5G 沪A·D12345 Available')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-vehicle-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-vehicle-card__copy').attributes('role')).toBe('button')
  })
})
