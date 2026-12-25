import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeDeviceCard from '../../uni_modules/see-u-ui/components/see-device-card/see-device-card.vue'

const base = {
  name: '客厅空调',
  deviceId: 'AC-20261225001',
  location: '客厅',
  model: 'KFR-35GW',
  firmware: 'v2.3.1',
  battery: 86,
  signal: 72,
  lastActive: '2026-12-25 20:30',
  status: 'online' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeDeviceCard', () => {
  it('renders name, device id, location, model, firmware, levels and last active', () => {
    const wrapper = mount(SeeDeviceCard, { props: base })
    expect(wrapper.find('.see-device-card__title').text()).toBe('客厅空调')
    expect(wrapper.find('.see-device-card__no').text()).toBe('Device ID AC-20261225001')
    expect(wrapper.find('.see-device-card__location .see-device-card__meta-text').text()).toBe('客厅')
    expect(wrapper.find('.see-device-card__model .see-device-card__meta-text').text()).toBe('KFR-35GW')
    expect(wrapper.find('.see-device-card__firmware .see-device-card__meta-text').text()).toBe('v2.3.1')
    expect(wrapper.find('.see-device-card__battery .see-device-card__level-text').text()).toBe('86%')
    expect(wrapper.find('.see-device-card__battery .see-device-card__level-fill').attributes('style')).toContain('width: 86%')
    expect(wrapper.find('.see-device-card__battery .see-device-card__level-bar').attributes('aria-valuenow')).toBe('86')
    expect(wrapper.find('.see-device-card__signal .see-device-card__level-text').text()).toBe('72%')
    expect(wrapper.find('.see-device-card__signal .see-device-card__level-fill').attributes('style')).toContain('width: 72%')
    expect(wrapper.find('.see-device-card__last-active .see-device-card__meta-text').text()).toBe('2026-12-25 20:30')
    expect(wrapper.classes()).toContain('see-device-card--online')
    expect(wrapper.find('.see-device-card__status').text()).toBe('Online')
    expect(wrapper.findAll('.see-device-card__button-text').map((n) => n.text())).toEqual(['Toggle', 'Control'])
    expect((wrapper.vm as any).status).toBe('online')
  })

  it('clamps and formats levels and hides optional fields', () => {
    const str = mount(SeeDeviceCard, { props: { ...base, battery: '45.6', signal: '弱' } })
    expect(str.find('.see-device-card__battery .see-device-card__level-text').text()).toBe('46%')
    expect(str.find('.see-device-card__signal .see-device-card__level-text').text()).toBe('弱')
    expect(str.find('.see-device-card__signal .see-device-card__level-bar').exists()).toBe(false)
    const clamp = mount(SeeDeviceCard, { props: { ...base, battery: 140, signal: -5 } })
    expect(clamp.find('.see-device-card__battery .see-device-card__level-text').text()).toBe('100%')
    expect(clamp.find('.see-device-card__signal .see-device-card__level-text').text()).toBe('0%')
    const low = mount(SeeDeviceCard, { props: { ...base, battery: 15 } })
    expect(low.find('.see-device-card__battery .see-device-card__level-fill').classes()).toContain('see-device-card__level-fill--low')
    const zero = mount(SeeDeviceCard, { props: { ...base, battery: 0 } })
    expect(zero.find('.see-device-card__battery .see-device-card__level-text').text()).toBe('0%')
    for (const battery of [Number.NaN, Number.POSITIVE_INFINITY]) {
      const bad = mount(SeeDeviceCard, { props: { name: '设备', battery } })
      expect(bad.find('.see-device-card__battery').exists()).toBe(false)
    }
    const wrapper = mount(SeeDeviceCard, { props: { name: '设备' } })
    expect(wrapper.find('.see-device-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-device-card__location').exists()).toBe(false)
    expect(wrapper.find('.see-device-card__model').exists()).toBe(false)
    expect(wrapper.find('.see-device-card__firmware').exists()).toBe(false)
    expect(wrapper.find('.see-device-card__battery').exists()).toBe(false)
    expect(wrapper.find('.see-device-card__signal').exists()).toBe(false)
    expect(wrapper.find('.see-device-card__last-active').exists()).toBe(false)
    const blank = mount(SeeDeviceCard, { props: { name: '设备', battery: '  ', signal: ' ' } })
    expect(blank.find('.see-device-card__battery').exists()).toBe(false)
    expect(blank.find('.see-device-card__signal').exists()).toBe(false)
    const invalid = mount(SeeDeviceCard, { props: { name: '设备', status: 'unknown' as any } })
    expect(invalid.classes()).toContain('see-device-card--online')
    expect((invalid.vm as any).status).toBe('online')
  })

  it('copies device id and emits onCopy on success only', async () => {
    const wrapper = mount(SeeDeviceCard, { props: base })
    await wrapper.find('.see-device-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('AC-20261225001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['AC-20261225001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeDeviceCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-device-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeDeviceCard, { props: { ...base, copyText: '复制 ID' } })
    expect(custom.find('.see-device-card__copy-text').text()).toBe('复制 ID')
  })

  it('online and standby show toggle and control; card tap emits onClick', async () => {
    for (const status of ['online', 'standby'] as const) {
      const wrapper = mount(SeeDeviceCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-device-card--' + status)
      const buttons = wrapper.findAll('.see-device-card__button')
      expect(buttons.map((b) => b.text())).toEqual(['Toggle', 'Control'])
      await buttons[0].trigger('tap')
      await buttons[1].trigger('tap')
      expect(wrapper.emitted('onToggle')).toEqual([[status]])
      expect(wrapper.emitted('onControl')).toEqual([[status]])
      expect(wrapper.emitted('onClick')).toBeUndefined()
      await wrapper.trigger('tap')
      expect(wrapper.emitted('onClick')).toHaveLength(1)
      const vm = wrapper.vm as any
      vm.toggle()
      vm.control()
      vm.reconnect()
      vm.diagnose()
      expect(wrapper.emitted('onToggle')).toHaveLength(2)
      expect(wrapper.emitted('onControl')).toHaveLength(2)
      expect(wrapper.emitted('onReconnect')).toBeUndefined()
      expect(wrapper.emitted('onDiagnose')).toBeUndefined()
    }
    const standby = mount(SeeDeviceCard, { props: { ...base, status: 'standby' } })
    expect(standby.find('.see-device-card__status').text()).toBe('Standby')
    const custom = mount(SeeDeviceCard, { props: { ...base, toggleText: '电源', controlText: '调节' } })
    expect(custom.findAll('.see-device-card__button-text').map((n) => n.text())).toEqual(['电源', '调节'])
  })

  it('offline and fault show diagnose and reconnect buttons', async () => {
    for (const status of ['offline', 'fault'] as const) {
      const wrapper = mount(SeeDeviceCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-device-card--' + status)
      const buttons = wrapper.findAll('.see-device-card__button')
      expect(buttons.map((b) => b.text())).toEqual(['Diagnose', 'Reconnect'])
      await buttons[0].trigger('tap')
      await buttons[1].trigger('tap')
      expect(wrapper.emitted('onDiagnose')).toEqual([[status]])
      expect(wrapper.emitted('onReconnect')).toEqual([[status]])
      expect(wrapper.emitted('onClick')).toBeUndefined()
      const vm = wrapper.vm as any
      vm.diagnose()
      vm.reconnect()
      vm.toggle()
      vm.control()
      expect(wrapper.emitted('onDiagnose')).toHaveLength(2)
      expect(wrapper.emitted('onReconnect')).toHaveLength(2)
      expect(wrapper.emitted('onToggle')).toBeUndefined()
      expect(wrapper.emitted('onControl')).toBeUndefined()
    }
    const fault = mount(SeeDeviceCard, { props: { ...base, status: 'fault' } })
    expect(fault.find('.see-device-card__status').text()).toBe('Fault')
    const offline = mount(SeeDeviceCard, { props: { ...base, status: 'offline' } })
    expect(offline.find('.see-device-card__status').text()).toBe('Offline')
    const custom = mount(SeeDeviceCard, { props: { ...base, status: 'offline', diagnoseText: '检测', reconnectText: '重连' } })
    expect(custom.findAll('.see-device-card__button-text').map((n) => n.text())).toEqual(['检测', '重连'])
  })

  it('upgrading shows detail button with status', async () => {
    const wrapper = mount(SeeDeviceCard, { props: { ...base, status: 'upgrading' } })
    expect(wrapper.classes()).toContain('see-device-card--upgrading')
    expect(wrapper.find('.see-device-card__status').text()).toBe('Upgrading')
    const buttons = wrapper.findAll('.see-device-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['View details'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['upgrading']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.toggle()
    vm.control()
    vm.reconnect()
    vm.diagnose()
    expect(wrapper.emitted('onToggle')).toBeUndefined()
    expect(wrapper.emitted('onControl')).toBeUndefined()
    expect(wrapper.emitted('onReconnect')).toBeUndefined()
    expect(wrapper.emitted('onDiagnose')).toBeUndefined()
    const custom = mount(SeeDeviceCard, { props: { ...base, status: 'upgrading', detailText: '详情' } })
    expect(custom.find('.see-device-card__button-text').text()).toBe('详情')
    const hidden = mount(SeeDeviceCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-device-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    const wrapper = mount(SeeDeviceCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-device-card--disabled')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const buttons = wrapper.findAll('.see-device-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    const vm = wrapper.vm as any
    vm.toggle()
    vm.control()
    vm.copy()
    expect(wrapper.emitted('onToggle')).toBeUndefined()
    expect(wrapper.emitted('onControl')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    expect(wrapper.find('.see-device-card__copy').exists()).toBe(false)
    const offline = mount(SeeDeviceCard, { props: { ...base, status: 'offline', isDisabled: true } })
    const offButtons = offline.findAll('.see-device-card__button')
    await offButtons[0].trigger('tap')
    await offButtons[1].trigger('tap')
    ;(offline.vm as any).reconnect()
    ;(offline.vm as any).diagnose()
    expect(offline.emitted('onReconnect')).toBeUndefined()
    expect(offline.emitted('onDiagnose')).toBeUndefined()
    const upgrading = mount(SeeDeviceCard, { props: { ...base, status: 'upgrading', isDisabled: true } })
    await upgrading.find('.see-device-card__button').trigger('tap')
    expect(upgrading.emitted('onDetail')).toBeUndefined()
    const aria = mount(SeeDeviceCard, { props: { ...base, ariaLabel: '我的设备' } })
    expect(aria.attributes('aria-label')).toBe('我的设备')
    const auto = mount(SeeDeviceCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Device 客厅空调 AC-20261225001 Online')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-device-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-device-card__copy').attributes('role')).toBe('button')
    expect(auto.find('.see-device-card__level-bar').attributes('role')).toBe('progressbar')
  })
})
