import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeChargingCard from '../../uni_modules/see-u-ui/components/see-charging-card/see-charging-card.vue'

describe('SeeChargingCard (MP-WEIXIN)', () => {
  it('renders charging session with stop button and soc', async () => {
    const wrapper = mount(SeeChargingCard, {
      props: {
        stationName: 'MP 科技园充电站',
        chargerCode: 'GUN1',
        connectorType: '直流快充',
        power: 120,
        soc: 62,
        energy: 18.6,
        duration: '00:25:40',
        amount: 27.9,
        status: 'charging'
      }
    })
    expect((wrapper.vm as any).status).toBe('charging')
    expect((wrapper.vm as any).soc).toBe(62)
    expect(wrapper.find('.see-charging-card__status').text()).toBe('充电中')
    expect(wrapper.find('.see-charging-card__no').text()).toBe('充电枪编号 GUN1')
    expect(wrapper.find('.see-charging-card__power .see-charging-card__meta-text').text()).toBe('120 kW')
    expect(wrapper.find('.see-charging-card__soc-text').text()).toBe('62%')
    expect(wrapper.find('.see-charging-card__energy .see-charging-card__stat-value').text()).toBe('18.6 kWh')
    expect(wrapper.find('.see-charging-card__amount .see-charging-card__stat-value').text()).toBe('¥27.90')
    let buttons = wrapper.findAll('.see-charging-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['停止充电'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onStop')).toEqual([['charging']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ status: 'idle' })
    expect(wrapper.find('.see-charging-card__status').text()).toBe('空闲')
    buttons = wrapper.findAll('.see-charging-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['预约', '开始充电'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onReserve')).toEqual([['idle']])
    expect(wrapper.emitted('onStart')).toEqual([['idle']])
    wrapper.unmount()
  })

  it('shows completed, fault and reserved actions, copies and blocks when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeChargingCard, {
      props: { stationName: 'MP 市民中心充电站', chargerCode: 'GUN2', soc: '100', amount: '35.64', status: 'completed' }
    })
    expect(wrapper.find('.see-charging-card__status').text()).toBe('已完成')
    expect(wrapper.find('.see-charging-card__soc-text').text()).toBe('100%')
    let buttons = wrapper.findAll('.see-charging-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '去支付'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['completed']])
    expect(wrapper.emitted('onPay')).toEqual([['completed']])
    await wrapper.setProps({ status: 'fault' })
    expect(wrapper.find('.see-charging-card__status').text()).toBe('故障')
    buttons = wrapper.findAll('.see-charging-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '报修'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['completed'], ['fault']])
    expect(wrapper.emitted('onReport')).toEqual([['fault']])
    await wrapper.setProps({ status: 'reserved' })
    expect(wrapper.find('.see-charging-card__status').text()).toBe('已预约')
    buttons = wrapper.findAll('.see-charging-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['取消预约', '开始充电'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onCancel')).toEqual([['reserved']])
    expect(wrapper.emitted('onStart')).toEqual([['reserved']])
    await wrapper.find('.see-charging-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['GUN2']])
    await wrapper.setProps({ isDisabled: true })
    await wrapper.findAll('.see-charging-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onStart')).toHaveLength(1)
    expect(wrapper.find('.see-charging-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
