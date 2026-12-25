import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeGymCard from '../../uni_modules/see-u-ui/components/see-gym-card/see-gym-card.vue'

const base = {
  venue: '星动健身（科技园店）',
  plan: '年卡会员',
  cardCode: 'GYM2026120001',
  coach: '李教练',
  period: '2026-01-01 至 2026-12-31',
  remaining: 365,
  remainingUnit: 'days' as const,
  location: '3F 力量区',
  status: 'active' as const
}

const setClipboardData = vi.fn()

beforeEach(() => {
  setClipboardData.mockReset()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData }
})

const buttonsOf = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('.see-gym-card__button-text').map((n) => n.text())

describe('SeeGymCard', () => {
  it('renders venue, plan, code, coach, location, period and remaining days', () => {
    const wrapper = mount(SeeGymCard, { props: base })
    expect(wrapper.find('.see-gym-card__title').text()).toBe('星动健身（科技园店）')
    expect(wrapper.find('.see-gym-card__plan').text()).toBe('年卡会员')
    expect(wrapper.find('.see-gym-card__no').text()).toBe('Card code GYM2026120001')
    expect(wrapper.find('.see-gym-card__coach .see-gym-card__meta-text').text()).toBe('李教练')
    expect(wrapper.find('.see-gym-card__location .see-gym-card__meta-text').text()).toBe('3F 力量区')
    expect(wrapper.find('.see-gym-card__period .see-gym-card__meta-text').text()).toBe('2026-01-01 至 2026-12-31')
    expect(wrapper.find('.see-gym-card__remaining-text').text()).toBe('365 days')
    expect(wrapper.classes()).toContain('see-gym-card--active')
    expect(wrapper.find('.see-gym-card__status').text()).toBe('Active')
    expect(buttonsOf(wrapper)).toEqual(['View details', 'Book'])
    expect((wrapper.vm as any).status).toBe('active')
  })

  it('formats remaining sessions and days and hides optional fields', () => {
    const sessions = mount(SeeGymCard, { props: { ...base, remaining: 8, remainingUnit: 'sessions' } })
    expect(sessions.find('.see-gym-card__remaining-text').text()).toBe('8 sessions')
    const str = mount(SeeGymCard, { props: { ...base, remaining: '12.9', remainingUnit: 'sessions' } })
    expect(str.find('.see-gym-card__remaining-text').text()).toBe('12 sessions')
    const badUnit = mount(SeeGymCard, { props: { ...base, remaining: '3', remainingUnit: 'weeks' as any } })
    expect(badUnit.find('.see-gym-card__remaining-text').text()).toBe('3 sessions')
    const text = mount(SeeGymCard, { props: { ...base, remaining: '不限次' } })
    expect(text.find('.see-gym-card__remaining-text').text()).toBe('不限次')
    const zero = mount(SeeGymCard, { props: { ...base, remaining: 0 } })
    expect(zero.find('.see-gym-card__remaining-text').text()).toBe('0 days')
    for (const bad of ['', -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const w = mount(SeeGymCard, { props: { ...base, remaining: bad, period: '' } })
      expect(w.find('.see-gym-card__period-row').exists()).toBe(false)
    }
    const remainingOnly = mount(SeeGymCard, { props: { venue: '场馆', remaining: 2 } })
    expect(remainingOnly.find('.see-gym-card__period-row').exists()).toBe(true)
    expect(remainingOnly.find('.see-gym-card__period').exists()).toBe(false)
    const empty = mount(SeeGymCard, { props: { venue: '场馆' } })
    expect(empty.find('.see-gym-card__plan').exists()).toBe(false)
    expect(empty.find('.see-gym-card__no-row').exists()).toBe(false)
    expect(empty.find('.see-gym-card__coach-row').exists()).toBe(false)
    expect(empty.find('.see-gym-card__period-row').exists()).toBe(false)
    const locationOnly = mount(SeeGymCard, { props: { venue: '场馆', location: '1F' } })
    expect(locationOnly.find('.see-gym-card__coach-row').exists()).toBe(true)
    expect(locationOnly.find('.see-gym-card__coach').exists()).toBe(false)
    const invalid = mount(SeeGymCard, { props: { venue: '场馆', status: 'unknown' as any } })
    expect(invalid.classes()).toContain('see-gym-card--active')
    expect((invalid.vm as any).status).toBe('active')
  })

  it('copies card code and emits onCopy on success only', async () => {
    const wrapper = mount(SeeGymCard, { props: base })
    await wrapper.find('.see-gym-card__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const arg = setClipboardData.mock.calls[0][0]
    expect(arg.data).toBe('GYM2026120001')
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    arg.success()
    expect(wrapper.emitted('onCopy')).toEqual([['GYM2026120001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    ;(wrapper.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const off = mount(SeeGymCard, { props: { ...base, isCopyable: false } })
    expect(off.find('.see-gym-card__copy').exists()).toBe(false)
    ;(off.vm as any).copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)
    const custom = mount(SeeGymCard, { props: { ...base, copyText: '复制卡号' } })
    expect(custom.find('.see-gym-card__copy-text').text()).toBe('复制卡号')
  })

  it('active shows detail and book; card tap emits onClick', async () => {
    const wrapper = mount(SeeGymCard, { props: base })
    const buttons = wrapper.findAll('.see-gym-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['active']])
    expect(wrapper.emitted('onBook')).toEqual([['active']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.book()
    vm.detail()
    vm.cancel()
    vm.checkIn()
    vm.renew()
    vm.unfreeze()
    vm.review()
    expect(wrapper.emitted('onBook')).toHaveLength(2)
    expect(wrapper.emitted('onDetail')).toHaveLength(2)
    for (const ev of ['onCancel', 'onCheckIn', 'onRenew', 'onUnfreeze', 'onReview']) expect(wrapper.emitted(ev)).toBeUndefined()
    const custom = mount(SeeGymCard, { props: { ...base, detailText: '详情', bookText: '约课' } })
    expect(buttonsOf(custom)).toEqual(['详情', '约课'])
  })

  it('booked shows cancel and check-in', async () => {
    const wrapper = mount(SeeGymCard, { props: { ...base, status: 'booked' } })
    expect(wrapper.classes()).toContain('see-gym-card--booked')
    expect(wrapper.find('.see-gym-card__status').text()).toBe('Booked')
    expect(buttonsOf(wrapper)).toEqual(['Cancel booking', 'Check in'])
    const buttons = wrapper.findAll('.see-gym-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onCancel')).toEqual([['booked']])
    expect(wrapper.emitted('onCheckIn')).toEqual([['booked']])
    expect(wrapper.emitted('onDetail')).toBeUndefined()
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const vm = wrapper.vm as any
    vm.cancel()
    vm.checkIn()
    vm.detail()
    vm.book()
    expect(wrapper.emitted('onCancel')).toHaveLength(2)
    expect(wrapper.emitted('onCheckIn')).toHaveLength(2)
    expect(wrapper.emitted('onDetail')).toBeUndefined()
    expect(wrapper.emitted('onBook')).toBeUndefined()
    const custom = mount(SeeGymCard, { props: { ...base, status: 'booked', cancelText: '取消', checkInText: '到店签到' } })
    expect(buttonsOf(custom)).toEqual(['取消', '到店签到'])
  })

  it('expired shows renew; frozen shows unfreeze; checked-in and completed show review', async () => {
    const expired = mount(SeeGymCard, { props: { ...base, status: 'expired', remaining: 0 } })
    expect(expired.classes()).toContain('see-gym-card--expired')
    expect(expired.find('.see-gym-card__status').text()).toBe('Expired')
    expect(buttonsOf(expired)).toEqual(['View details', 'Renew'])
    let buttons = expired.findAll('.see-gym-card__button')
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(expired.emitted('onDetail')).toEqual([['expired']])
    expect(expired.emitted('onRenew')).toEqual([['expired']])
    expect(expired.emitted('onClick')).toBeUndefined()
    let vm = expired.vm as any
    vm.renew()
    vm.book()
    vm.unfreeze()
    expect(expired.emitted('onRenew')).toHaveLength(2)
    expect(expired.emitted('onBook')).toBeUndefined()
    expect(expired.emitted('onUnfreeze')).toBeUndefined()

    const frozen = mount(SeeGymCard, { props: { ...base, status: 'frozen' } })
    expect(frozen.classes()).toContain('see-gym-card--frozen')
    expect(frozen.find('.see-gym-card__status').text()).toBe('Frozen')
    expect(buttonsOf(frozen)).toEqual(['View details', 'Unfreeze'])
    buttons = frozen.findAll('.see-gym-card__button')
    await buttons[1].trigger('tap')
    expect(frozen.emitted('onUnfreeze')).toEqual([['frozen']])
    vm = frozen.vm as any
    vm.unfreeze()
    vm.renew()
    vm.review()
    expect(frozen.emitted('onUnfreeze')).toHaveLength(2)
    expect(frozen.emitted('onRenew')).toBeUndefined()
    expect(frozen.emitted('onReview')).toBeUndefined()

    for (const status of ['checkedIn', 'completed'] as const) {
      const w = mount(SeeGymCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-gym-card--' + status)
      expect(buttonsOf(w)).toEqual(['View details', 'Review'])
      const bs = w.findAll('.see-gym-card__button')
      await bs[0].trigger('tap')
      await bs[1].trigger('tap')
      expect(w.emitted('onDetail')).toEqual([[status]])
      expect(w.emitted('onReview')).toEqual([[status]])
      expect(w.emitted('onClick')).toBeUndefined()
      ;(w.vm as any).review()
      ;(w.vm as any).checkIn()
      expect(w.emitted('onReview')).toHaveLength(2)
      expect(w.emitted('onCheckIn')).toBeUndefined()
    }
    expect(
      mount(SeeGymCard, { props: { ...base, status: 'checkedIn' } })
        .find('.see-gym-card__status')
        .text()
    ).toBe('Checked in')
    expect(
      mount(SeeGymCard, { props: { ...base, status: 'completed' } })
        .find('.see-gym-card__status')
        .text()
    ).toBe('Completed')
    const custom = mount(SeeGymCard, { props: { ...base, status: 'expired', renewText: '续卡' } })
    expect(buttonsOf(custom)).toEqual(['View details', '续卡'])
    const hidden = mount(SeeGymCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-gym-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    const wrapper = mount(SeeGymCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-gym-card--disabled')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    for (const b of wrapper.findAll('.see-gym-card__button')) await b.trigger('tap')
    const vm = wrapper.vm as any
    vm.book()
    vm.detail()
    vm.copy()
    expect(wrapper.emitted('onBook')).toBeUndefined()
    expect(wrapper.emitted('onDetail')).toBeUndefined()
    expect(setClipboardData).not.toHaveBeenCalled()
    expect(wrapper.find('.see-gym-card__copy').exists()).toBe(false)
    const cases: Array<[string, string[]]> = [
      ['booked', ['cancel', 'checkIn']],
      ['expired', ['detail', 'renew']],
      ['frozen', ['detail', 'unfreeze']],
      ['checkedIn', ['detail', 'review']],
      ['completed', ['detail', 'review']]
    ]
    for (const [status, methods] of cases) {
      const w = mount(SeeGymCard, { props: { ...base, status: status as any, isDisabled: true } })
      for (const b of w.findAll('.see-gym-card__button')) await b.trigger('tap')
      for (const m of methods) (w.vm as any)[m]()
      for (const ev of ['onCancel', 'onCheckIn', 'onRenew', 'onUnfreeze', 'onReview', 'onDetail', 'onBook']) {
        expect(w.emitted(ev)).toBeUndefined()
      }
    }
    const aria = mount(SeeGymCard, { props: { ...base, ariaLabel: '我的健身卡' } })
    expect(aria.attributes('aria-label')).toBe('我的健身卡')
    const auto = mount(SeeGymCard, { props: base })
    expect(auto.attributes('aria-label')).toBe('Gym card 星动健身（科技园店） GYM2026120001 Active')
    expect(auto.attributes('role')).toBe('region')
    expect(auto.find('.see-gym-card__button').attributes('role')).toBe('button')
    expect(auto.find('.see-gym-card__button').attributes('aria-disabled')).toBe('false')
    expect(auto.find('.see-gym-card__copy').attributes('role')).toBe('button')
  })
})
