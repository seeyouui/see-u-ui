import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeDeviceCard from '../../uni_modules/see-u-ui/components/see-device-card/see-device-card.vue'

describe('SeeDeviceCard (MP-WEIXIN)', () => {
  it('renders online device with toggle and control buttons', async () => {
    const wrapper = mount(SeeDeviceCard, {
      props: {
        name: 'MP 客厅空调',
        deviceId: 'AC1',
        location: '客厅',
        model: 'KFR-35GW',
        firmware: 'v2.3.1',
        battery: 86,
        signal: 72,
        lastActive: '2026-12-25 20:30',
        status: 'online'
      }
    })
    expect((wrapper.vm as any).status).toBe('online')
    expect(wrapper.find('.see-device-card__status').text()).toBe('在线')
    expect(wrapper.find('.see-device-card__no').text()).toBe('设备 ID AC1')
    expect(wrapper.find('.see-device-card__battery .see-device-card__level-text').text()).toBe('86%')
    expect(wrapper.find('.see-device-card__location .see-device-card__meta-text').text()).toBe('客厅')
    const buttons = wrapper.findAll('.see-device-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['开关', '控制'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onToggle')).toEqual([['online']])
    expect(wrapper.emitted('onControl')).toEqual([['online']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ status: 'standby' })
    expect(wrapper.find('.see-device-card__status').text()).toBe('待机')
    expect(wrapper.findAll('.see-device-card__button').map((b) => b.text())).toEqual(['开关', '控制'])
    wrapper.unmount()
  })

  it('shows reconnect and diagnose when offline, detail when upgrading, copies and blocks when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeDeviceCard, {
      props: { name: 'MP 卧室门锁', deviceId: 'LK2', battery: 12, signal: '弱', status: 'offline' }
    })
    expect(wrapper.find('.see-device-card__status').text()).toBe('离线')
    expect(wrapper.find('.see-device-card__signal .see-device-card__level-text').text()).toBe('弱')
    let buttons = wrapper.findAll('.see-device-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['诊断', '重新连接'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDiagnose')).toEqual([['offline']])
    expect(wrapper.emitted('onReconnect')).toEqual([['offline']])
    await wrapper.setProps({ status: 'fault' })
    expect(wrapper.find('.see-device-card__status').text()).toBe('故障')
    expect(wrapper.findAll('.see-device-card__button').map((b) => b.text())).toEqual(['诊断', '重新连接'])
    await wrapper.setProps({ status: 'upgrading' })
    expect(wrapper.find('.see-device-card__status').text()).toBe('升级中')
    buttons = wrapper.findAll('.see-device-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['upgrading']])
    await wrapper.find('.see-device-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['LK2']])
    await wrapper.setProps({ status: 'offline', isDisabled: true })
    await wrapper.findAll('.see-device-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onReconnect')).toHaveLength(1)
    expect(wrapper.find('.see-device-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
