import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeShiftCard from '../../uni_modules/see-u-ui/components/see-shift-card/see-shift-card.vue'

const base = {
  title: '早班',
  shiftCode: 'SH20261228001',
  date: '2026-12-28',
  weekday: '周一',
  startTime: '08:00',
  endTime: '16:00',
  duration: '8 小时',
  location: '1F 前台',
  assignee: '张三',
  note: '交接：钥匙在前台抽屉',
  status: 'upcoming' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeShiftCard', () => {
  it('renders title, shift code, date, times, location, assignee and note', () => {
    const wrapper = mount(SeeShiftCard, { props: base })
    expect(wrapper.find('.see-shift-card__title').text()).toBe('早班')
    expect(wrapper.find('.see-shift-card__no').text()).toBe('Shift code SH20261228001')
    expect(wrapper.find('.see-shift-card__date .see-shift-card__meta-text').text()).toBe('2026-12-28 周一')
    const times = wrapper.findAll('.see-shift-card__time-text').map((n) => n.text())
    expect(times).toEqual(['08:00', '16:00'])
    expect(wrapper.find('.see-shift-card__duration-text').text()).toBe('8 小时')
    expect(wrapper.find('.see-shift-card__location .see-shift-card__meta-text').text()).toBe('1F 前台')
    expect(wrapper.find('.see-shift-card__assignee .see-shift-card__meta-text').text()).toBe('张三')
    expect(wrapper.find('.see-shift-card__note').text()).toBe('Handoff note：交接：钥匙在前台抽屉')
    expect(wrapper.classes()).toContain('see-shift-card--upcoming')
    expect(wrapper.find('.see-shift-card__status').text()).toBe('Upcoming')
    expect(wrapper.findAll('.see-shift-card__button-text').map((n) => n.text())).toEqual(['Request change', 'Swap'])
    expect((wrapper.vm as any).status).toBe('upcoming')
  })

  it('hides optional fields when empty and falls back on invalid status', () => {
    const wrapper = mount(SeeShiftCard, { props: { title: '休息' } })
    expect(wrapper.find('.see-shift-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-shift-card__date').exists()).toBe(false)
    expect(wrapper.find('.see-shift-card__time').exists()).toBe(false)
    expect(wrapper.find('.see-shift-card__location').exists()).toBe(false)
    expect(wrapper.find('.see-shift-card__assignee').exists()).toBe(false)
    expect(wrapper.find('.see-shift-card__note').exists()).toBe(false)
    expect(wrapper.classes()).toContain('see-shift-card--upcoming')
    const weekdayOnly = mount(SeeShiftCard, { props: { title: '休息', weekday: '周日' } })
    expect(weekdayOnly.find('.see-shift-card__date .see-shift-card__meta-text').text()).toBe('周日')
    const startOnly = mount(SeeShiftCard, { props: { title: '早班', startTime: '08:00' } })
    expect(startOnly.findAll('.see-shift-card__time-text').map((n) => n.text())).toEqual(['08:00', '-'])
    const invalid = mount(SeeShiftCard, { props: { title: '早班', status: 'unknown' as any } })
    expect(invalid.classes()).toContain('see-shift-card--upcoming')
    expect((invalid.vm as any).status).toBe('upcoming')
  })

  it('copies shift code and emits onCopy on success only', async () => {
    const wrapper = mount(SeeShiftCard, { props: base })
    await wrapper.find('.see-shift-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('SH20261228001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['SH20261228001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeShiftCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-shift-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeShiftCard, { props: { ...base, copyText: '复制编号' } })
    expect(custom.find('.see-shift-card__copy-text').text()).toBe('复制编号')
  })

  it('upcoming shows request change and swap buttons with status; card tap emits onClick', async () => {
    const wrapper = mount(SeeShiftCard, { props: base })
    const buttons = wrapper.findAll('.see-shift-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Request change', 'Swap'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onRequestChange')).toEqual([['upcoming']])
    expect(wrapper.emitted('onSwap')).toEqual([['upcoming']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.requestChange()
    vm.swap()
    vm.checkIn()
    vm.handoff()
    expect(wrapper.emitted('onRequestChange')).toHaveLength(2)
    expect(wrapper.emitted('onSwap')).toHaveLength(2)
    expect(wrapper.emitted('onCheckIn')).toBeUndefined()
    expect(wrapper.emitted('onHandoff')).toBeUndefined()
    const custom = mount(SeeShiftCard, { props: { ...base, swapText: '申请换班', requestChangeText: '调班' } })
    expect(custom.findAll('.see-shift-card__button-text').map((n) => n.text())).toEqual(['调班', '申请换班'])
  })

  it('on duty shows handoff and check-in buttons with status', async () => {
    const wrapper = mount(SeeShiftCard, { props: { ...base, status: 'onDuty' } })
    expect(wrapper.classes()).toContain('see-shift-card--onDuty')
    expect(wrapper.find('.see-shift-card__status').text()).toBe('On duty')
    const buttons = wrapper.findAll('.see-shift-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Handoff', 'Check in'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onHandoff')).toEqual([['onDuty']])
    expect(wrapper.emitted('onCheckIn')).toEqual([['onDuty']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.handoff()
    vm.checkIn()
    vm.swap()
    vm.requestChange()
    expect(wrapper.emitted('onHandoff')).toHaveLength(2)
    expect(wrapper.emitted('onCheckIn')).toHaveLength(2)
    expect(wrapper.emitted('onSwap')).toBeUndefined()
    expect(wrapper.emitted('onRequestChange')).toBeUndefined()
    const custom = mount(SeeShiftCard, { props: { ...base, status: 'onDuty', checkInText: '打卡', handoffText: '交班' } })
    expect(custom.findAll('.see-shift-card__button-text').map((n) => n.text())).toEqual(['交班', '打卡'])
  })

  it('completed, swapped and off show detail button with status', async () => {
    const statuses = ['completed', 'swapped', 'off'] as const
    const labels = ['Completed', 'Swapped', 'Off']
    for (const [i, status] of statuses.entries()) {
      const w = mount(SeeShiftCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-shift-card--' + status)
      expect(w.find('.see-shift-card__status').text()).toBe(labels[i])
      const buttons = w.findAll('.see-shift-card__button')
      expect(buttons.map((b) => b.text())).toEqual(['View details'])
      await buttons[0].trigger('tap')
      expect(w.emitted('onDetail')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      const vm = w.vm as any
      vm.swap()
      vm.requestChange()
      vm.checkIn()
      vm.handoff()
      expect(w.emitted('onSwap')).toBeUndefined()
      expect(w.emitted('onRequestChange')).toBeUndefined()
      expect(w.emitted('onCheckIn')).toBeUndefined()
      expect(w.emitted('onHandoff')).toBeUndefined()
    }
    const custom = mount(SeeShiftCard, { props: { ...base, status: 'off', detailText: '详情' } })
    expect(custom.find('.see-shift-card__button-text').text()).toBe('详情')
    const hidden = mount(SeeShiftCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-shift-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    const wrapper = mount(SeeShiftCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-shift-card--disabled')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const buttons = wrapper.findAll('.see-shift-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    const vm = wrapper.vm as any
    vm.swap()
    vm.requestChange()
    vm.copy()
    expect(wrapper.emitted('onSwap')).toBeUndefined()
    expect(wrapper.emitted('onRequestChange')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    expect(wrapper.find('.see-shift-card__copy').exists()).toBe(false)
    const duty = mount(SeeShiftCard, { props: { ...base, status: 'onDuty', isDisabled: true } })
    await duty.findAll('.see-shift-card__button')[1].trigger('tap')
    ;(duty.vm as any).checkIn()
    ;(duty.vm as any).handoff()
    expect(duty.emitted('onCheckIn')).toBeUndefined()
    expect(duty.emitted('onHandoff')).toBeUndefined()
    const done = mount(SeeShiftCard, { props: { ...base, status: 'completed', isDisabled: true } })
    await done.find('.see-shift-card__button').trigger('tap')
    expect(done.emitted('onDetail')).toBeUndefined()
    const aria = mount(SeeShiftCard, { props: { ...base, ariaLabel: '我的班次' } })
    expect(aria.attributes('aria-label')).toBe('我的班次')
    const auto = mount(SeeShiftCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Shift 早班 SH20261228001 2026-12-28 周一 Upcoming')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-shift-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-shift-card__copy').attributes('role')).toBe('button')
  })
})
