/**
 * SeeCalendar 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端日期选择、范围外日期禁用、日期格子语义、非法 monthsCount / firstDayOfWeek、
 * minDate 晚于 maxDate、formatter 返回 null、范围值顺序，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCalendar from '../../uni_modules/see-u-ui/components/see-calendar/see-calendar.vue'

const base = { defaultDate: '2026-06-15', monthsCount: 1 }
const dayByText = (w: ReturnType<typeof mount>, text: string) =>
  w
    .findAll('.see-calendar__month')[0]
    .findAll('.see-calendar__day')
    .find((d) => !d.classes().includes('see-calendar__day--placeholder') && d.find('.see-calendar__day-text').text() === text)!
const leading = (x: ReturnType<typeof mount>) => x.findAll('.see-calendar__day').findIndex((d) => d.find('.see-calendar__day-text').exists())

describe('SeeCalendar (MP-WEIXIN)', () => {
  it('点击日期触发 onSelect', async () => {
    const w = mount(SeeCalendar, { props: { ...base, isShowConfirm: false } })
    await dayByText(w, '8').trigger('tap')
    expect((w.emitted('update:modelValue')?.[0]?.[0] as Date).getDate()).toBe(8)
  })

  it('点击范围外的禁用日期不触发 onSelect', async () => {
    const w = mount(SeeCalendar, { props: { ...base, maxDate: '2026-06-10' } })
    await dayByText(w, '12').trigger('tap')
    expect(w.emitted('onSelect')).toBeUndefined()
  })

  it('日期格子具有 gridcell 语义与 aria-selected / aria-disabled', () => {
    const w = mount(SeeCalendar, { props: { ...base, modelValue: '2026-06-03', minDate: '2026-06-02' } })
    expect(dayByText(w, '3').attributes('role')).toBe('gridcell')
    expect(dayByText(w, '3').attributes('aria-selected')).toBe('true')
    expect(dayByText(w, '1').attributes('aria-disabled')).toBe('true')
  })

  it('monthsCount 非法时渲染默认 6 个月', () => {
    for (const bad of [NaN, 0, -1]) {
      const w = mount(SeeCalendar, { props: { defaultDate: '2026-06-15', monthsCount: bad as any } })
      expect(w.findAll('.see-calendar__month')).toHaveLength(6)
    }
  })

  it('firstDayOfWeek 超出范围时按 7 取模', () => {
    const w = mount(SeeCalendar, { props: { ...base, firstDayOfWeek: 9 as any } })
    const tue = mount(SeeCalendar, { props: { ...base, firstDayOfWeek: 2 } })
    expect(leading(w)).toBe(leading(tue))
  })

  it('minDate 晚于 maxDate 时交换两者', () => {
    const w = mount(SeeCalendar, { props: { ...base, minDate: '2026-06-10', maxDate: '2026-06-05' } })
    expect(dayByText(w, '7').classes()).not.toContain('see-calendar__day--disabled')
    expect(dayByText(w, '11').classes()).toContain('see-calendar__day--disabled')
  })

  it('formatter 返回 null 时保留默认日期格子', () => {
    const w = mount(SeeCalendar, { props: { ...base, formatter: (() => null) as any } })
    expect(dayByText(w, '15').exists()).toBe(true)
  })

  it('范围 modelValue 起止颠倒时按时间顺序显示', () => {
    const w = mount(SeeCalendar, { props: { ...base, mode: 'range', modelValue: ['2026-06-05', '2026-06-02'] } })
    expect(dayByText(w, '2').classes()).toContain('see-calendar__day--start')
    expect(dayByText(w, '3').classes()).toContain('see-calendar__day--middle')
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeeCalendar, { props: { ...base } })
    await dayByText(w, '8').trigger('keydown', { key: 'Enter' })
    expect(w.emitted('onSelect')).toBeUndefined()
  })
})
