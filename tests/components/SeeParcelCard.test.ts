import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeParcelCard from '../../uni_modules/see-u-ui/components/see-parcel-card/see-parcel-card.vue'

const base = {
  courier: '顺丰速运',
  trackingNo: 'SF1234567890123',
  pickupCode: '8-2-1605',
  location: '1 号楼大厅 A 柜 12 格',
  recipient: '张三',
  arrivalTime: '2026-12-25 10:20',
  overdueTime: '2026-12-27 10:20',
  status: 'arrived' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

describe('SeeParcelCard', () => {
  it('renders courier, tracking no, pickup code, location, recipient and times', () => {
    const wrapper = mount(SeeParcelCard, { props: base })
    expect(wrapper.find('.see-parcel-card__name').text()).toBe('顺丰速运')
    expect(wrapper.find('.see-parcel-card__no').text()).toBe('Tracking no. SF1234567890123')
    expect(wrapper.find('.see-parcel-card__pickup-code').text()).toBe('8-2-1605')
    expect(wrapper.find('.see-parcel-card__location .see-parcel-card__meta-text').text()).toBe('1 号楼大厅 A 柜 12 格')
    expect(wrapper.find('.see-parcel-card__recipient .see-parcel-card__meta-text').text()).toBe('张三')
    expect(wrapper.find('.see-parcel-card__arrival-time .see-parcel-card__meta-text').text()).toBe('2026-12-25 10:20')
    expect(wrapper.find('.see-parcel-card__overdue-time .see-parcel-card__meta-text').text()).toBe('2026-12-27 10:20')
    expect(wrapper.classes()).toContain('see-parcel-card--arrived')
    expect(wrapper.find('.see-parcel-card__status').text()).toBe('Ready for pickup')
    expect(wrapper.findAll('.see-parcel-card__button-text').map((n) => n.text())).toEqual(['Show code', 'Pick up'])
    expect((wrapper.vm as any).status).toBe('arrived')
  })

  it('hides optional fields when empty and falls back on invalid status', () => {
    const wrapper = mount(SeeParcelCard, { props: { courier: '中通快递' } })
    expect(wrapper.find('.see-parcel-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-parcel-card__pickup-code-row').exists()).toBe(false)
    expect(wrapper.find('.see-parcel-card__location').exists()).toBe(false)
    expect(wrapper.find('.see-parcel-card__recipient').exists()).toBe(false)
    expect(wrapper.find('.see-parcel-card__arrival-time').exists()).toBe(false)
    expect(wrapper.find('.see-parcel-card__overdue-time').exists()).toBe(false)
    expect(wrapper.classes()).toContain('see-parcel-card--inTransit')
    expect(wrapper.find('.see-parcel-card__status').text()).toBe('In transit')
    const codeOnly = mount(SeeParcelCard, { props: { courier: '中通快递', pickupCode: '1234' } })
    expect(codeOnly.find('.see-parcel-card__pickup-code').text()).toBe('1234')
    const invalid = mount(SeeParcelCard, { props: { courier: '中通快递', status: 'unknown' as any } })
    expect(invalid.classes()).toContain('see-parcel-card--inTransit')
    expect((invalid.vm as any).status).toBe('inTransit')
  })

  it('copies tracking number and emits onCopy on success only', async () => {
    const wrapper = mount(SeeParcelCard, { props: base })
    await wrapper.find('.see-parcel-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('SF1234567890123')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['SF1234567890123']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeParcelCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-parcel-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeParcelCard, { props: { ...base, copyText: '复制单号' } })
    expect(custom.find('.see-parcel-card__copy-text').text()).toBe('复制单号')
  })

  it('arrived and overdue show show-code and pickup buttons with status; card tap emits onClick', async () => {
    for (const status of ['arrived', 'overdue'] as const) {
      const w = mount(SeeParcelCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-parcel-card--' + status)
      const buttons = w.findAll('.see-parcel-card__button')
      expect(buttons.map((b) => b.text())).toEqual(['Show code', 'Pick up'])
      await buttons[0].trigger('tap')
      await buttons[1].trigger('tap')
      expect(w.emitted('onShowCode')).toEqual([[status]])
      expect(w.emitted('onPickup')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      await w.trigger('tap')
      expect(w.emitted('onClick')).toHaveLength(1)
      const vm = w.vm as any
      vm.showCode()
      vm.pickup()
      vm.track()
      expect(w.emitted('onShowCode')).toHaveLength(2)
      expect(w.emitted('onPickup')).toHaveLength(2)
      expect(w.emitted('onTrack')).toBeUndefined()
    }
    const overdue = mount(SeeParcelCard, { props: { ...base, status: 'overdue' } })
    expect(overdue.find('.see-parcel-card__status').text()).toBe('Overdue')
    const custom = mount(SeeParcelCard, { props: { ...base, showCodeText: '亮码', pickupText: '开柜取件' } })
    expect(custom.findAll('.see-parcel-card__button-text').map((n) => n.text())).toEqual(['亮码', '开柜取件'])
  })

  it('in transit shows track button with status', async () => {
    const wrapper = mount(SeeParcelCard, { props: { ...base, status: 'inTransit' } })
    expect(wrapper.classes()).toContain('see-parcel-card--inTransit')
    const buttons = wrapper.findAll('.see-parcel-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['Track'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onTrack')).toEqual([['inTransit']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.track()
    vm.pickup()
    vm.showCode()
    expect(wrapper.emitted('onTrack')).toHaveLength(2)
    expect(wrapper.emitted('onPickup')).toBeUndefined()
    expect(wrapper.emitted('onShowCode')).toBeUndefined()
    const custom = mount(SeeParcelCard, { props: { ...base, status: 'inTransit', trackText: '物流详情' } })
    expect(custom.find('.see-parcel-card__button-text').text()).toBe('物流详情')
  })

  it('picked up and returned show detail button with status', async () => {
    const statuses = ['pickedUp', 'returned'] as const
    const labels = ['Picked up', 'Returned']
    for (const [i, status] of statuses.entries()) {
      const w = mount(SeeParcelCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-parcel-card--' + status)
      expect(w.find('.see-parcel-card__status').text()).toBe(labels[i])
      const buttons = w.findAll('.see-parcel-card__button')
      expect(buttons.map((b) => b.text())).toEqual(['View details'])
      await buttons[0].trigger('tap')
      expect(w.emitted('onDetail')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      const vm = w.vm as any
      vm.track()
      vm.pickup()
      vm.showCode()
      expect(w.emitted('onTrack')).toBeUndefined()
      expect(w.emitted('onPickup')).toBeUndefined()
      expect(w.emitted('onShowCode')).toBeUndefined()
    }
    const custom = mount(SeeParcelCard, { props: { ...base, status: 'returned', detailText: '详情' } })
    expect(custom.find('.see-parcel-card__button-text').text()).toBe('详情')
    const hidden = mount(SeeParcelCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-parcel-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    const wrapper = mount(SeeParcelCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-parcel-card--disabled')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const buttons = wrapper.findAll('.see-parcel-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    ;(wrapper.vm as any).showCode()
    ;(wrapper.vm as any).pickup()
    ;(wrapper.vm as any).copy()
    expect(wrapper.emitted('onShowCode')).toBeUndefined()
    expect(wrapper.emitted('onPickup')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    expect(wrapper.find('.see-parcel-card__copy').exists()).toBe(false)
    const dt = mount(SeeParcelCard, { props: { ...base, status: 'inTransit', isDisabled: true } })
    await dt.find('.see-parcel-card__button').trigger('tap')
    ;(dt.vm as any).track()
    expect(dt.emitted('onTrack')).toBeUndefined()
    const dp = mount(SeeParcelCard, { props: { ...base, status: 'pickedUp', isDisabled: true } })
    await dp.find('.see-parcel-card__button').trigger('tap')
    expect(dp.emitted('onDetail')).toBeUndefined()
    const aria = mount(SeeParcelCard, { props: { ...base, ariaLabel: '我的包裹' } })
    expect(aria.attributes('aria-label')).toBe('我的包裹')
    const auto = mount(SeeParcelCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Parcel 顺丰速运 SF1234567890123 Ready for pickup')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-parcel-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-parcel-card__copy').attributes('role')).toBe('button')
  })
})
