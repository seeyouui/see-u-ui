import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { setupCardChecks } from './cardChecks'
import SeeChargingCard from '../../uni_modules/see-u-ui/components/see-charging-card/see-charging-card.vue'

const base = {
  stationName: '科技园超级充电站',
  chargerCode: 'GUN-A03',
  connectorType: '直流快充',
  power: 120,
  soc: 62,
  energy: 18.6,
  duration: '00:25:40',
  amount: 27.9,
  status: 'charging' as const
}

const { expectDisabledActions, expectCopy, expectAria } = setupCardChecks('see-charging-card', (props) =>
  mount(SeeChargingCard, { props: { ...base, ...props } })
)

const buttonsOf = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('.see-charging-card__button-text').map((n) => n.text())

describe('SeeChargingCard', () => {
  it('renders station, charger code, connector, power, soc, energy, duration and fee', () => {
    const wrapper = mount(SeeChargingCard, { props: base })
    expect(wrapper.find('.see-charging-card__title').text()).toBe('科技园超级充电站')
    expect(wrapper.find('.see-charging-card__no').text()).toBe('Charger code GUN-A03')
    expect(wrapper.find('.see-charging-card__connector-tag').text()).toBe('直流快充')
    expect(wrapper.find('.see-charging-card__power .see-charging-card__meta-text').text()).toBe('120 kW')
    expect(wrapper.find('.see-charging-card__soc-text').text()).toBe('62%')
    expect(wrapper.find('.see-charging-card__soc-fill').attributes('style')).toContain('width: 62%')
    expect(wrapper.find('.see-charging-card__soc-bar').attributes('aria-valuenow')).toBe('62')
    expect(wrapper.find('.see-charging-card__energy .see-charging-card__stat-value').text()).toBe('18.6 kWh')
    expect(wrapper.find('.see-charging-card__duration .see-charging-card__stat-value').text()).toBe('00:25:40')
    expect(wrapper.find('.see-charging-card__amount .see-charging-card__stat-value').text()).toBe('¥27.90')
    expect(wrapper.classes()).toContain('see-charging-card--charging')
    expect(wrapper.find('.see-charging-card__status').text()).toBe('Charging')
    expect(buttonsOf(wrapper)).toEqual(['Stop'])
    expect((wrapper.vm as any).status).toBe('charging')
    expect((wrapper.vm as any).soc).toBe(62)
  })

  it('formats, clamps and hides numeric values and optional fields', () => {
    const str = mount(SeeChargingCard, { props: { ...base, power: '60.5', energy: '7', amount: '12.5', soc: '48.4' } })
    expect(str.find('.see-charging-card__power .see-charging-card__meta-text').text()).toBe('60.5 kW')
    expect(str.find('.see-charging-card__energy .see-charging-card__stat-value').text()).toBe('7 kWh')
    expect(str.find('.see-charging-card__amount .see-charging-card__stat-value').text()).toBe('¥12.50')
    expect(str.find('.see-charging-card__soc-text').text()).toBe('48%')
    const custom = mount(SeeChargingCard, {
      props: { ...base, power: '超充', energy: '约 20 度', amount: '免费', soc: '未知', currency: '$' }
    })
    expect(custom.find('.see-charging-card__power .see-charging-card__meta-text').text()).toBe('超充')
    expect(custom.find('.see-charging-card__energy .see-charging-card__stat-value').text()).toBe('约 20 度')
    expect(custom.find('.see-charging-card__amount .see-charging-card__stat-value').text()).toBe('免费')
    expect(custom.find('.see-charging-card__soc-text').text()).toBe('未知')
    expect(custom.find('.see-charging-card__soc-bar').exists()).toBe(false)
    expect((custom.vm as any).soc).toBe(0)
    const dollar = mount(SeeChargingCard, { props: { ...base, currency: '$' } })
    expect(dollar.find('.see-charging-card__amount .see-charging-card__stat-value').text()).toBe('$27.90')
    const high = mount(SeeChargingCard, { props: { ...base, soc: 130 } })
    expect(high.find('.see-charging-card__soc-text').text()).toBe('100%')
    const low = mount(SeeChargingCard, { props: { ...base, soc: -5 } })
    expect(low.find('.see-charging-card__soc-text').text()).toBe('0%')
    expect(low.find('.see-charging-card__soc-bar').attributes('aria-valuenow')).toBe('0')
    for (const soc of ['', Number.NaN, Number.POSITIVE_INFINITY]) {
      const bad = mount(SeeChargingCard, { props: { ...base, soc } })
      expect(bad.find('.see-charging-card__soc').exists()).toBe(false)
    }
    const hiddenSoc = mount(SeeChargingCard, { props: { ...base, isShowSoc: false } })
    expect(hiddenSoc.find('.see-charging-card__soc').exists()).toBe(false)
    for (const bad of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const w = mount(SeeChargingCard, { props: { ...base, power: bad, energy: bad, amount: bad } })
      expect(w.find('.see-charging-card__info').exists()).toBe(true)
      expect(w.find('.see-charging-card__power').exists()).toBe(false)
      expect(w.find('.see-charging-card__energy').exists()).toBe(false)
      expect(w.find('.see-charging-card__amount').exists()).toBe(false)
    }
    const zero = mount(SeeChargingCard, { props: { ...base, power: 0, energy: 0, amount: 0 } })
    expect(zero.find('.see-charging-card__power .see-charging-card__meta-text').text()).toBe('0 kW')
    expect(zero.find('.see-charging-card__amount .see-charging-card__stat-value').text()).toBe('¥0.00')
    const empty = mount(SeeChargingCard, { props: { stationName: '充电站' } })
    expect(empty.find('.see-charging-card__no-row').exists()).toBe(false)
    expect(empty.find('.see-charging-card__info').exists()).toBe(false)
    expect(empty.find('.see-charging-card__soc').exists()).toBe(false)
    expect(empty.find('.see-charging-card__stats').exists()).toBe(false)
    const powerOnly = mount(SeeChargingCard, { props: { stationName: '充电站', power: 7 } })
    expect(powerOnly.find('.see-charging-card__info').exists()).toBe(true)
    expect(powerOnly.find('.see-charging-card__connector').exists()).toBe(false)
    const durationOnly = mount(SeeChargingCard, { props: { stationName: '充电站', duration: '00:10:00' } })
    expect(durationOnly.find('.see-charging-card__stats').exists()).toBe(true)
    const invalid = mount(SeeChargingCard, { props: { stationName: '充电站', status: 'unknown' as any } })
    expect(invalid.classes()).toContain('see-charging-card--idle')
    expect((invalid.vm as any).status).toBe('idle')
  })

  it('copies charger code and emits onCopy on success only', async () => {
    await expectCopy('GUN-A03', '复制编号')
  })

  it('idle shows reserve and start, charging shows stop; card tap emits onClick', async () => {
    const idle = mount(SeeChargingCard, { props: { ...base, status: 'idle' } })
    expect(idle.find('.see-charging-card__status').text()).toBe('Idle')
    let buttons = idle.findAll('.see-charging-card__button')
    expect(buttonsOf(idle)).toEqual(['Reserve', 'Start'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(idle.emitted('onReserve')).toEqual([['idle']])
    expect(idle.emitted('onStart')).toEqual([['idle']])
    expect(idle.emitted('onClick')).toBeUndefined()
    await idle.trigger('tap')
    expect(idle.emitted('onClick')).toHaveLength(1)
    let vm = idle.vm as any
    vm.reserve()
    vm.start()
    vm.stop()
    vm.pay()
    vm.report()
    vm.cancel()
    expect(idle.emitted('onReserve')).toHaveLength(2)
    expect(idle.emitted('onStart')).toHaveLength(2)
    expect(idle.emitted('onStop')).toBeUndefined()
    expect(idle.emitted('onPay')).toBeUndefined()
    expect(idle.emitted('onReport')).toBeUndefined()
    expect(idle.emitted('onCancel')).toBeUndefined()
    const custom = mount(SeeChargingCard, { props: { ...base, status: 'idle', reserveText: '预约枪', startText: '启动' } })
    expect(buttonsOf(custom)).toEqual(['预约枪', '启动'])

    const charging = mount(SeeChargingCard, { props: base })
    buttons = charging.findAll('.see-charging-card__button')
    await buttons[0].trigger('tap')
    expect(charging.emitted('onStop')).toEqual([['charging']])
    expect(charging.emitted('onClick')).toBeUndefined()
    vm = charging.vm as any
    vm.stop()
    vm.start()
    vm.reserve()
    expect(charging.emitted('onStop')).toHaveLength(2)
    expect(charging.emitted('onStart')).toBeUndefined()
    expect(charging.emitted('onReserve')).toBeUndefined()
    const customStop = mount(SeeChargingCard, { props: { ...base, stopText: '结束' } })
    expect(buttonsOf(customStop)).toEqual(['结束'])
  })

  it('completed shows detail and pay, fault shows detail and report', async () => {
    const wrapper = mount(SeeChargingCard, { props: { ...base, soc: 100, status: 'completed' } })
    expect(wrapper.classes()).toContain('see-charging-card--completed')
    expect(wrapper.find('.see-charging-card__status').text()).toBe('Completed')
    let buttons = wrapper.findAll('.see-charging-card__button')
    expect(buttonsOf(wrapper)).toEqual(['View details', 'Pay'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['completed']])
    expect(wrapper.emitted('onPay')).toEqual([['completed']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    let vm = wrapper.vm as any
    vm.pay()
    vm.stop()
    vm.report()
    expect(wrapper.emitted('onPay')).toHaveLength(2)
    expect(wrapper.emitted('onStop')).toBeUndefined()
    expect(wrapper.emitted('onReport')).toBeUndefined()
    const custom = mount(SeeChargingCard, { props: { ...base, status: 'completed', detailText: '详情', payText: '付款' } })
    expect(buttonsOf(custom)).toEqual(['详情', '付款'])

    const fault = mount(SeeChargingCard, { props: { ...base, status: 'fault' } })
    expect(fault.classes()).toContain('see-charging-card--fault')
    expect(fault.find('.see-charging-card__status').text()).toBe('Fault')
    buttons = fault.findAll('.see-charging-card__button')
    expect(buttonsOf(fault)).toEqual(['View details', 'Report'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(fault.emitted('onDetail')).toEqual([['fault']])
    expect(fault.emitted('onReport')).toEqual([['fault']])
    vm = fault.vm as any
    vm.report()
    vm.pay()
    vm.cancel()
    expect(fault.emitted('onReport')).toHaveLength(2)
    expect(fault.emitted('onPay')).toBeUndefined()
    expect(fault.emitted('onCancel')).toBeUndefined()
    const customFault = mount(SeeChargingCard, { props: { ...base, status: 'fault', reportText: '报障' } })
    expect(buttonsOf(customFault)).toEqual(['View details', '报障'])
  })

  it('reserved shows cancel and start buttons', async () => {
    const wrapper = mount(SeeChargingCard, { props: { ...base, status: 'reserved' } })
    expect(wrapper.classes()).toContain('see-charging-card--reserved')
    expect(wrapper.find('.see-charging-card__status').text()).toBe('Reserved')
    const buttons = wrapper.findAll('.see-charging-card__button')
    expect(buttonsOf(wrapper)).toEqual(['Cancel', 'Start'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onCancel')).toEqual([['reserved']])
    expect(wrapper.emitted('onStart')).toEqual([['reserved']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.cancel()
    vm.start()
    vm.reserve()
    vm.stop()
    expect(wrapper.emitted('onCancel')).toHaveLength(2)
    expect(wrapper.emitted('onStart')).toHaveLength(2)
    expect(wrapper.emitted('onReserve')).toBeUndefined()
    expect(wrapper.emitted('onStop')).toBeUndefined()
    const custom = mount(SeeChargingCard, { props: { ...base, status: 'reserved', cancelText: '取消', startText: '开始' } })
    expect(buttonsOf(custom)).toEqual(['取消', '开始'])
    const hidden = mount(SeeChargingCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-charging-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    await expectDisabledActions((status) => mount(SeeChargingCard, { props: { ...base, status, isDisabled: true } }), {
      buttons: { idle: 2, charging: 1, completed: 2, fault: 2, reserved: 2 },
      methods: ['reserve', 'start', 'stop', 'pay', 'report', 'cancel'],
      events: ['onReserve', 'onStart', 'onStop', 'onPay', 'onDetail', 'onReport', 'onCancel']
    })
    const auto = expectAria('我的充电', 'Charging 科技园超级充电站 GUN-A03 Charging')
    expect(auto.find('.see-charging-card__soc-bar').attributes('role')).toBe('progressbar')
  })
})
