import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { mountWithProps } from '../mountWithProps'
import { nextTick } from 'vue'
import SeeCalendar from '../../uni_modules/see-u-ui/components/see-calendar/see-calendar.vue'

/**
 * 工具：构造一个基准日期（避免依赖系统时间的不稳定）
 * 选择 2026-06-15（周一）作为锚点，便于测试一周布局
 */
const ANCHOR = new Date(2026, 5, 15) // 2026-06-15

const buildDate = (y: number, m: number, d: number) => new Date(y, m - 1, d)

describe('SeeCalendar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // ============================================================
  // 基础渲染
  // ============================================================

  it('基础渲染', () => {
    const wrapper = mountWithProps(SeeCalendar, { defaultDate: ANCHOR })
    expect(wrapper.find('.see-calendar').exists()).toBe(true)
  })

  it('渲染顶部标题与默认文案', () => {
    const wrapper = mountWithProps(SeeCalendar, { defaultDate: ANCHOR })
    expect(wrapper.find('.see-calendar__header').exists()).toBe(true)
    expect(wrapper.text()).toContain('Date Selection')
  })

  it('isShowTitle=false 时不渲染标题', () => {
    const wrapper = mountWithProps(SeeCalendar, { defaultDate: ANCHOR, isShowTitle: false })
    expect(wrapper.find('.see-calendar__title').exists()).toBe(false)
  })

  it('渲染星期头（默认周日开始）', () => {
    const wrapper = mountWithProps(SeeCalendar, { defaultDate: ANCHOR })
    const weekdays = wrapper.findAll('.see-calendar__weekday')
    expect(weekdays.length).toBe(7)
    expect(weekdays[0].text()).toBe('Su')
    expect(weekdays[6].text()).toBe('Sa')
  })

  it('firstDayOfWeek=1 时星期头从周一开始', () => {
    const wrapper = mountWithProps(SeeCalendar, { defaultDate: ANCHOR, firstDayOfWeek: 1 })
    const weekdays = wrapper.findAll('.see-calendar__weekday')
    expect(weekdays[0].text()).toBe('Mo')
    expect(weekdays[6].text()).toBe('Su')
  })

  it('isShowSubtitle=false 时不渲染星期头', () => {
    const wrapper = mountWithProps(SeeCalendar, { defaultDate: ANCHOR, isShowSubtitle: false })
    expect(wrapper.find('.see-calendar__weekdays').exists()).toBe(false)
  })

  it('monthsCount 决定渲染的月份数', () => {
    const wrapper = mountWithProps(SeeCalendar, { defaultDate: ANCHOR, monthsCount: 3 })
    const months = wrapper.findAll('.see-calendar__month')
    expect(months.length).toBe(3)
  })

  it('月份标题展示年月', () => {
    const wrapper = mountWithProps(SeeCalendar, { defaultDate: ANCHOR, monthsCount: 1 })
    expect(wrapper.text()).toContain('2026')
    expect(wrapper.text()).toContain('6')
  })

  // ============================================================
  // 单选模式
  // ============================================================

  it('单选：点击日期触发 onSelect', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'single', defaultDate: ANCHOR, monthsCount: 1, isShowConfirm: false })
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    expect(days.length).toBeGreaterThan(0)
    await days[10].trigger('tap')
    expect(wrapper.emitted('onSelect')).toBeTruthy()
  })

  it('单选：选中后该日期带 selected 类', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'single', defaultDate: ANCHOR, monthsCount: 1, modelValue: buildDate(2026, 6, 15) })
    await nextTick()
    const selected = wrapper.find('.see-calendar__day--selected')
    expect(selected.exists()).toBe(true)
    expect(selected.text()).toContain('15')
  })

  it('单选：isShowConfirm=false 时点击立即触发 update:modelValue', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'single', defaultDate: ANCHOR, monthsCount: 1, isShowConfirm: false })
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    await days[5].trigger('tap')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
  })

  it('单选：isShowConfirm=true 时点击日期不触发 update:modelValue，点击确认才触发', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'single', defaultDate: ANCHOR, monthsCount: 1, isShowConfirm: true })
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    await days[5].trigger('tap')
    // 选中态触发了 onSelect，但还未 confirm
    expect(wrapper.emitted('onSelect')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
    // 点击确认按钮
    const confirmBtn = wrapper.find('.see-calendar__confirm')
    expect(confirmBtn.exists()).toBe(true)
    await confirmBtn.trigger('tap')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('onConfirm')).toBeTruthy()
  })

  // ============================================================
  // 多选模式
  // ============================================================

  it('多选：多次点击累加', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'multiple', defaultDate: ANCHOR, monthsCount: 1, isShowConfirm: false })
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    await days[2].trigger('tap')
    await days[5].trigger('tap')
    await days[10].trigger('tap')
    const events = wrapper.emitted('update:modelValue')
    expect(events).toBeTruthy()
    const last = events![events!.length - 1][0] as Date[]
    expect(Array.isArray(last)).toBe(true)
    expect(last.length).toBe(3)
  })

  it('多选：再次点击已选日期则取消选中', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'multiple', defaultDate: ANCHOR, monthsCount: 1, isShowConfirm: false })
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    await days[5].trigger('tap')
    await days[5].trigger('tap')
    const events = wrapper.emitted('update:modelValue')!
    const last = events[events.length - 1][0] as Date[]
    expect(last.length).toBe(0)
  })

  it('多选：modelValue 数组渲染多个 selected 类', async () => {
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'multiple',
      defaultDate: ANCHOR,
      monthsCount: 1,
      modelValue: [buildDate(2026, 6, 10), buildDate(2026, 6, 12)]
    })
    await nextTick()
    const selected = wrapper.findAll('.see-calendar__day--selected')
    expect(selected.length).toBe(2)
  })

  it('多选按本地日期匹配，同一轮渲染不逐格重复读取已选日期', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'multiple', monthsCount: 1, modelValue: [new Date(2026, 5, 10, 23)] })
    const days = wrapper.findAll('[role="gridcell"]')
    await days[19].trigger('tap')
    const [first] = wrapper.emitted<[Date[]]>('onSelect')![0][0]
    const read = vi.spyOn(first, 'getFullYear')
    first.setDate(12)
    first.setHours(23)
    await wrapper.setProps({ rowHeight: 96 })
    expect(days[9].attributes('aria-selected')).toBe('false')
    expect(days[11].attributes('aria-selected')).toBe('true')
    expect(days[11].classes()).toContain('see-calendar__day--selected')
    expect(days[11].attributes('tabindex')).toBe('0')
    expect(read.mock.calls.length).toBeLessThan(days.length)
    read.mockRestore()
    wrapper.unmount()
  })

  // ============================================================
  // 范围模式
  // ============================================================

  it('范围：先点开始再点结束', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'range', defaultDate: ANCHOR, monthsCount: 1, isShowConfirm: false })
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    await days[5].trigger('tap')
    await days[10].trigger('tap')
    const events = wrapper.emitted('update:modelValue')!
    const last = events[events.length - 1][0] as Date[]
    expect(last.length).toBe(2)
    expect(last[0].getTime()).toBeLessThan(last[1].getTime())
  })

  it('范围：选中起止后中间日期带 middle 类', async () => {
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'range',
      defaultDate: ANCHOR,
      monthsCount: 1,
      modelValue: [buildDate(2026, 6, 10), buildDate(2026, 6, 15)]
    })
    await nextTick()
    const middles = wrapper.findAll('.see-calendar__day--middle')
    expect(middles.length).toBeGreaterThan(0)
  })

  it('范围：start 与 end 带对应类', async () => {
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'range',
      defaultDate: ANCHOR,
      monthsCount: 1,
      modelValue: [buildDate(2026, 6, 10), buildDate(2026, 6, 15)]
    })
    await nextTick()
    expect(wrapper.find('.see-calendar__day--start').exists()).toBe(true)
    expect(wrapper.find('.see-calendar__day--end').exists()).toBe(true)
  })

  it('范围：超过 maxRange 触发 onOverRange', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'range', defaultDate: ANCHOR, monthsCount: 1, maxRange: 3, isShowConfirm: false })
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    await days[5].trigger('tap') // start
    await days[12].trigger('tap') // 跨越 7 天，超过 maxRange=3
    expect(wrapper.emitted('onOverRange')).toBeTruthy()
  })

  it('范围：allowSameDay=false 时同一天会被视作起点（重置）', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'range', defaultDate: ANCHOR, monthsCount: 1, isShowConfirm: false, allowSameDay: false })
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    await days[5].trigger('tap')
    await days[5].trigger('tap')
    // 不应有完整范围
    const events = wrapper.emitted('update:modelValue') || []
    const last = events[events.length - 1]?.[0] as Date[] | undefined
    expect(!last || last.length < 2).toBe(true)
  })

  it('范围：allowSameDay=true 时允许同一天起止', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'range', defaultDate: ANCHOR, monthsCount: 1, isShowConfirm: false, allowSameDay: true })
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    await days[5].trigger('tap')
    await days[5].trigger('tap')
    const events = wrapper.emitted('update:modelValue')!
    const last = events[events.length - 1][0] as Date[]
    expect(last.length).toBe(2)
    expect(last[0].getTime()).toBe(last[1].getTime())
  })

  // ============================================================
  // 最小最大日期 / 禁用
  // ============================================================

  it('minDate / maxDate 范围外日期禁用', () => {
    const wrapper = mountWithProps(SeeCalendar, {
      defaultDate: ANCHOR,
      monthsCount: 1,
      minDate: buildDate(2026, 6, 10),
      maxDate: buildDate(2026, 6, 20)
    })
    const disabled = wrapper.findAll('.see-calendar__day--disabled')
    expect(disabled.length).toBeGreaterThan(0)
  })

  it('点击禁用日期不触发 onSelect 但触发 onClickDay', async () => {
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'single',
      defaultDate: ANCHOR,
      monthsCount: 1,
      minDate: buildDate(2026, 6, 10),
      maxDate: buildDate(2026, 6, 20),
      isShowConfirm: false
    })
    const disabled = wrapper.findAll('.see-calendar__day--disabled')
    expect(disabled.length).toBeGreaterThan(0)
    await disabled[0].trigger('tap')
    expect(wrapper.emitted('onSelect')).toBeFalsy()
    expect(wrapper.emitted('onClickDay')).toBeTruthy()
  })

  // ============================================================
  // formatter
  // ============================================================

  it('formatter 可以注入 topInfo / bottomInfo / className', () => {
    const wrapper = mountWithProps(SeeCalendar, {
      defaultDate: ANCHOR,
      monthsCount: 1,
      formatter: (day: any) => {
        if (day.date && day.date.getDate() === 1) {
          day.topInfo = '初一'
          day.bottomInfo = '休'
          day.className = 'see-test-holiday'
        }
        return day
      }
    })
    expect(wrapper.text()).toContain('初一')
    expect(wrapper.text()).toContain('休')
    expect(wrapper.find('.see-test-holiday').exists()).toBe(true)
  })

  it('formatter 可以将日期标记为禁用', async () => {
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'single',
      defaultDate: ANCHOR,
      monthsCount: 1,
      isShowConfirm: false,
      formatter: (day: any) => {
        if (day.date && day.date.getDate() === 15) {
          day.isDisabled = true
        }
        return day
      }
    })
    const disabled = wrapper.findAll('.see-calendar__day--disabled')
    // 至少包含日期 15 这一天
    const has15 = disabled.some((d) => d.text().includes('15'))
    expect(has15).toBe(true)
  })

  // ============================================================
  // 只读
  // ============================================================

  it('isReadonly=true 时点击不触发选中', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'single', defaultDate: ANCHOR, monthsCount: 1, isShowConfirm: false, isReadonly: true })
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    await days[5].trigger('tap')
    expect(wrapper.emitted('onSelect')).toBeFalsy()
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  // ============================================================
  // 默认值 / 边界
  // ============================================================

  it('无 modelValue 且无 defaultDate 时不崩溃', () => {
    const wrapper = mountWithProps(SeeCalendar, { monthsCount: 1 })
    expect(wrapper.find('.see-calendar').exists()).toBe(true)
  })

  it('modelValue 为字符串日期可正常解析', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'single', defaultDate: ANCHOR, monthsCount: 1, modelValue: '2026-06-15' as any })
    await nextTick()
    expect(wrapper.find('.see-calendar__day--selected').exists()).toBe(true)
  })

  it('modelValue 为时间戳可正常解析', async () => {
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'single',
      defaultDate: ANCHOR,
      monthsCount: 1,
      modelValue: buildDate(2026, 6, 15).getTime() as any
    })
    await nextTick()
    expect(wrapper.find('.see-calendar__day--selected').exists()).toBe(true)
  })

  it('空数组 modelValue（多选）不渲染选中态且不崩溃', async () => {
    const wrapper = mountWithProps(SeeCalendar, { mode: 'multiple', defaultDate: ANCHOR, monthsCount: 1, modelValue: [] as any })
    await nextTick()
    expect(wrapper.findAll('.see-calendar__day--selected').length).toBe(0)
  })

  // ============================================================
  // 自定义文案
  // ============================================================

  it('自定义 title 渲染', () => {
    const wrapper = mountWithProps(SeeCalendar, { defaultDate: ANCHOR, title: '请选择出行日期' })
    expect(wrapper.text()).toContain('请选择出行日期')
  })

  it('自定义 confirmText 渲染', async () => {
    const wrapper = mountWithProps(SeeCalendar, { defaultDate: ANCHOR, mode: 'single', confirmText: '提交', monthsCount: 1 })
    // 必须先选中日期，按钮才会切到非 disabled 文案
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    await days[5].trigger('tap')
    expect(wrapper.text()).toContain('提交')
  })

  it('confirmDisabledText 在未选中时展示', () => {
    const wrapper = mountWithProps(SeeCalendar, { defaultDate: ANCHOR, mode: 'single', confirmText: '提交', confirmDisabledText: '请先选日期' })
    expect(wrapper.text()).toContain('请先选日期')
  })

  // ============================================================
  // 范围模式：跨月份选择
  // ============================================================

  it('范围：跨月份正确显示中间高亮', async () => {
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'range',
      defaultDate: ANCHOR,
      monthsCount: 3,
      modelValue: [buildDate(2026, 6, 28), buildDate(2026, 7, 5)]
    })
    await nextTick()
    expect(wrapper.find('.see-calendar__day--start').exists()).toBe(true)
    expect(wrapper.find('.see-calendar__day--end').exists()).toBe(true)
    expect(wrapper.findAll('.see-calendar__day--middle').length).toBeGreaterThan(0)
  })

  // ============================================================
  // 范围 UX：起止标签 / rangePrompt
  // ============================================================

  it('范围：起止日期显示默认开始/结束底部文案', async () => {
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'range',
      defaultDate: ANCHOR,
      monthsCount: 1,
      modelValue: [buildDate(2026, 6, 10), buildDate(2026, 6, 15)]
    })
    await nextTick()
    const start = wrapper.find('.see-calendar__day--start')
    const end = wrapper.find('.see-calendar__day--end')
    expect(start.exists()).toBe(true)
    expect(end.exists()).toBe(true)
    expect(start.text()).toContain('Start')
    expect(end.text()).toContain('End')
  })

  it('范围：自定义 startText / endText', async () => {
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'range',
      defaultDate: ANCHOR,
      monthsCount: 1,
      startText: '入住',
      endText: '离店',
      modelValue: [buildDate(2026, 6, 10), buildDate(2026, 6, 12)]
    })
    await nextTick()
    expect(wrapper.find('.see-calendar__day--start').text()).toContain('入住')
    expect(wrapper.find('.see-calendar__day--end').text()).toContain('离店')
  })

  it('范围：formatter bottomInfo 优先于起止文案', async () => {
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'range',
      defaultDate: ANCHOR,
      monthsCount: 1,
      modelValue: [buildDate(2026, 6, 10), buildDate(2026, 6, 12)],
      formatter: (day) => {
        if (day.date && day.date.getDate() === 10) {
          return { ...day, bottomInfo: '自定义' }
        }
        return day
      }
    })
    await nextTick()
    expect(wrapper.find('.see-calendar__day--start').text()).toContain('自定义')
    expect(wrapper.find('.see-calendar__day--start').text()).not.toContain('Start')
  })

  it('范围：超出 maxRange 触发 onOverRange 并调用 showToast', async () => {
    const showToast = vi.fn()
    // @ts-expect-error test stub
    globalThis.uni = { ...(globalThis.uni || {}), showToast }
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'range',
      defaultDate: ANCHOR,
      monthsCount: 1,
      maxRange: 3,
      isShowConfirm: false,
      isShowRangePrompt: true
    })
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    await days[0].trigger('tap')
    await days[5].trigger('tap')
    expect(wrapper.emitted('onOverRange')).toBeTruthy()
    expect(showToast).toHaveBeenCalled()
    const arg = showToast.mock.calls[0][0]
    expect(String(arg.title)).toContain('3')
  })

  it('范围：仅选起点时副标题自动提示选结束日期', async () => {
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'range',
      defaultDate: ANCHOR,
      monthsCount: 1,
      isShowConfirm: false
    })
    expect(wrapper.find('.see-calendar__subtitle').exists()).toBe(false)
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    await days[0].trigger('tap')
    await nextTick()
    const sub = wrapper.find('.see-calendar__subtitle')
    expect(sub.exists()).toBe(true)
    expect(sub.text()).toMatch(/Select end date|请选择结束日期/)
    await days[2].trigger('tap')
    await nextTick()
    expect(wrapper.find('.see-calendar__subtitle').exists()).toBe(false)
  })

  it('范围：显式 subtitle 覆盖自动提示', async () => {
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'range',
      defaultDate: ANCHOR,
      monthsCount: 1,
      subtitle: '自定义副标题',
      isShowConfirm: false
    })
    expect(wrapper.find('.see-calendar__subtitle').text()).toBe('自定义副标题')
    const days = wrapper.findAll('.see-calendar__day:not(.see-calendar__day--disabled):not(.see-calendar__day--placeholder)')
    await days[0].trigger('tap')
    await nextTick()
    expect(wrapper.find('.see-calendar__subtitle').text()).toBe('自定义副标题')
  })
  it('modelValue sync without deep watch stays fast under repeated setProps', async () => {
    const wrapper = mountWithProps(SeeCalendar, {
      mode: 'multiple',
      defaultDate: ANCHOR,
      monthsCount: 1,
      modelValue: [buildDate(2026, 6, 10)] as any
    })
    const t0 = performance.now()
    for (let i = 0; i < 50; i++) {
      await wrapper.setProps({
        modelValue: [buildDate(2026, 6, 10 + (i % 5)), buildDate(2026, 6, 12 + (i % 3))] as any
      })
    }
    const ms = performance.now() - t0
    // Lab bound: 50 syncs should stay well under 500ms in jsdom
    expect(ms).toBeLessThan(500)
    expect(wrapper.findAll('.see-calendar__day--selected').length).toBeGreaterThan(0)
    wrapper.unmount()
  })
})

describe('SeeCalendar keyboard, a11y and edge cases', () => {
  const daysOf = (w: ReturnType<typeof mount>) =>
    w.findAll('.see-calendar__day').filter((d) => !d.classes().includes('see-calendar__day--placeholder'))
  const dayByText = (w: ReturnType<typeof mount>, text: string, month = 0) =>
    w
      .findAll('.see-calendar__month')
      [month].findAll('.see-calendar__day')
      .find((d) => !d.classes().includes('see-calendar__day--placeholder') && d.find('.see-calendar__day-text').text() === text)!
  const base = { defaultDate: '2026-06-15', monthsCount: 1 }

  it('gives date cells gridcell semantics with aria-selected and aria-disabled', () => {
    const w = mountWithProps(SeeCalendar, { ...base, modelValue: '2026-06-03', minDate: '2026-06-02' })
    expect(w.find('.see-calendar__days').attributes('role')).toBe('grid')
    const d3 = dayByText(w, '3')
    expect(d3.attributes('role')).toBe('gridcell')
    expect(d3.attributes('aria-selected')).toBe('true')
    expect(dayByText(w, '4').attributes('aria-selected')).toBe('false')
    expect(dayByText(w, '1').attributes('aria-disabled')).toBe('true')
    expect(dayByText(w, '1').attributes('tabindex')).toBe('-1')
    const placeholder = w.findAll('.see-calendar__day--placeholder')[0]
    expect(placeholder.attributes('role')).toBeUndefined()
  })

  it('uses a roving tabindex that starts at the selected date', () => {
    const w = mountWithProps(SeeCalendar, { ...base, modelValue: '2026-06-03' })
    expect(dayByText(w, '3').attributes('tabindex')).toBe('0')
    expect(dayByText(w, '4').attributes('tabindex')).toBe('-1')
    const none = mountWithProps(SeeCalendar, { ...base })
    expect(dayByText(none, '1').attributes('tabindex')).toBe('0')
  })

  it('marks every cell disabled and removes it from the tab order when readonly', () => {
    const w = mountWithProps(SeeCalendar, { ...base, isReadonly: true })
    expect(daysOf(w).every((d) => d.attributes('tabindex') === '-1')).toBe(true)
    expect(dayByText(w, '5').attributes('aria-disabled')).toBe('true')
  })

  it('selects a date with Enter or Space and ignores repeated keydown', async () => {
    const w = mountWithProps(SeeCalendar, { ...base, isShowConfirm: false })
    await dayByText(w, '5').trigger('keydown', { key: ' ', repeat: true })
    expect(w.emitted('onSelect')).toBeUndefined()
    await dayByText(w, '5').trigger('keydown', { key: 'Enter' })
    expect(w.emitted('onSelect')).toHaveLength(1)
    expect((w.emitted('update:modelValue')?.[0]?.[0] as Date).getDate()).toBe(5)
    await dayByText(w, '6').trigger('keydown', { key: ' ' })
    expect((w.emitted('update:modelValue')?.[1]?.[0] as Date).getDate()).toBe(6)
  })

  it('ignores keyboard activation of disabled dates', async () => {
    const w = mountWithProps(SeeCalendar, { ...base, minDate: '2026-06-10' })
    await dayByText(w, '3').trigger('keydown', { key: 'Enter' })
    expect(w.emitted('onSelect')).toBeUndefined()
  })

  it('moves focus between dates with Arrow keys without changing the selection', async () => {
    const w = mount(SeeCalendar, { props: { ...base }, attachTo: document.body })
    const d10 = dayByText(w, '10')
    ;(d10.element as HTMLElement).focus()
    await d10.trigger('keydown', { key: 'ArrowRight' })
    await nextTick()
    expect(document.activeElement).toBe(dayByText(w, '11').element)
    await dayByText(w, '11').trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(document.activeElement).toBe(dayByText(w, '18').element)
    await dayByText(w, '18').trigger('keydown', { key: 'ArrowUp' })
    await nextTick()
    expect(document.activeElement).toBe(dayByText(w, '11').element)
    await dayByText(w, '11').trigger('keydown', { key: 'ArrowLeft' })
    await nextTick()
    expect(document.activeElement).toBe(dayByText(w, '10').element)
    expect(w.emitted('onSelect')).toBeUndefined()
    w.unmount()
  })

  it('gives the confirm button button semantics and confirms with Enter', async () => {
    const w = mountWithProps(SeeCalendar, { ...base, modelValue: '2026-06-03' })
    const btn = w.find('.see-calendar__confirm')
    expect(btn.attributes('role')).toBe('button')
    expect(btn.attributes('tabindex')).toBe('0')
    await btn.trigger('keydown', { key: 'Enter' })
    expect(w.emitted('onConfirm')).toHaveLength(1)
    const empty = mountWithProps(SeeCalendar, { ...base })
    expect(empty.find('.see-calendar__confirm').attributes('aria-disabled')).toBe('true')
    expect(empty.find('.see-calendar__confirm').attributes('tabindex')).toBe('-1')
    await empty.find('.see-calendar__confirm').trigger('keydown', { key: 'Enter' })
    expect(empty.emitted('onConfirm')).toBeUndefined()
  })

  it('keeps rendering the default months when monthsCount is invalid', () => {
    for (const bad of [NaN, Infinity, 0, -2, null]) {
      const w = mountWithProps(SeeCalendar, { defaultDate: '2026-06-15', monthsCount: bad as any })
      expect(w.findAll('.see-calendar__month')).toHaveLength(6)
    }
    const frac = mountWithProps(SeeCalendar, { defaultDate: '2026-06-15', monthsCount: 2.5 })
    expect(frac.findAll('.see-calendar__month')).toHaveLength(2)
  })

  it('normalizes an out-of-range firstDayOfWeek', () => {
    const w = mountWithProps(SeeCalendar, { ...base, firstDayOfWeek: 9 as any })
    const tue = mountWithProps(SeeCalendar, { ...base, firstDayOfWeek: 2 })
    const leading = (x: ReturnType<typeof mount>) => x.findAll('.see-calendar__day').findIndex((d) => d.find('.see-calendar__day-text').exists())
    expect(leading(w)).toBe(leading(tue))
    expect(w.findAll('.see-calendar__weekday').map((d) => d.text())).toEqual(tue.findAll('.see-calendar__weekday').map((d) => d.text()))
    const neg = mountWithProps(SeeCalendar, { ...base, firstDayOfWeek: -1 as any })
    const sat = mountWithProps(SeeCalendar, { ...base, firstDayOfWeek: 6 })
    expect(leading(neg)).toBe(leading(sat))
  })

  it('swaps minDate and maxDate when minDate is later than maxDate', async () => {
    const w = mountWithProps(SeeCalendar, { ...base, minDate: '2026-06-10', maxDate: '2026-06-05' })
    expect(dayByText(w, '7').classes()).not.toContain('see-calendar__day--disabled')
    expect(dayByText(w, '4').classes()).toContain('see-calendar__day--disabled')
    expect(dayByText(w, '11').classes()).toContain('see-calendar__day--disabled')
    await dayByText(w, '7').trigger('tap')
    expect(w.emitted('onSelect')).toHaveLength(1)
  })

  it('keeps the default day when formatter returns null', () => {
    const w = mountWithProps(SeeCalendar, { ...base, formatter: (() => null) as any })
    expect(dayByText(w, '15').exists()).toBe(true)
  })

  it('orders a reversed range modelValue so the middle days are highlighted', () => {
    const w = mountWithProps(SeeCalendar, { ...base, mode: 'range', modelValue: ['2026-06-05', '2026-06-02'] })
    expect(dayByText(w, '2').classes()).toContain('see-calendar__day--start')
    expect(dayByText(w, '3').classes()).toContain('see-calendar__day--middle')
    expect(dayByText(w, '5').classes()).toContain('see-calendar__day--end')
  })

  it('uses only the first two dates of a range modelValue with extra entries', () => {
    const w = mountWithProps(SeeCalendar, { ...base, mode: 'range', modelValue: ['2026-06-02', '2026-06-04', '2026-06-20'] })
    expect(dayByText(w, '20').classes()).not.toContain('see-calendar__day--end')
    expect(dayByText(w, '4').classes()).toContain('see-calendar__day--end')
  })
})
