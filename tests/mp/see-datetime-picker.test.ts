/**
 * SeeDatetimePicker 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端打开、确认、取消、触发区与工具栏语义、minDate / maxDate 颠倒、
 * 非法边界日期、越界 modelValue、月末溢出、time 与 month-day 字符串解析，
 * 以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeDatetimePicker from '../../uni_modules/see-u-ui/components/see-datetime-picker/see-datetime-picker.vue'

describe('SeeDatetimePicker (MP-WEIXIN)', () => {
  const openPicker = async (props: Record<string, unknown>) => {
    const w = mount(SeeDatetimePicker, { props })
    ;(w.vm as unknown as { open: () => void }).open()
    await nextTick()
    await nextTick()
    await nextTick()
    return w
  }
  const selected = (w: ReturnType<typeof mount>) =>
    w.findAll('.see-datetime-picker__column').map((c) => {
      const items = c.findAll('.see-datetime-picker__item')
      const idx = items.findIndex((i) => i.classes().includes('see-datetime-picker__item--selected'))
      return idx < 0 ? null : items[idx].text()
    })
  const optionCounts = (w: ReturnType<typeof mount>) =>
    w.findAll('.see-datetime-picker__column').map((c) => c.findAll('.see-datetime-picker__item').length)
  const confirm = async (w: ReturnType<typeof mount>) => {
    await w.find('.see-datetime-picker__toolbar-btn--confirm').trigger('click')
    await nextTick()
    return w.emitted('onConfirm')?.[0]?.[0] as Date
  }
  const ymd = (d: Date) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-')
  const hm = (d: Date) => [d.getHours(), d.getMinutes()].join(':')

  it('点击触发区打开面板', async () => {
    const w = mount(SeeDatetimePicker, { props: { type: 'date' } })
    await w.find('.see-datetime-picker').trigger('click')
    await nextTick()
    expect(w.find('.see-datetime-picker__popup').exists()).toBe(true)
  })

  it('禁用时点击不打开', async () => {
    const w = mount(SeeDatetimePicker, { props: { isDisabled: true } })
    await w.find('.see-datetime-picker').trigger('click')
    await nextTick()
    expect(w.find('.see-datetime-picker__popup').exists()).toBe(false)
  })

  it('确认触发 onConfirm 与 update:modelValue，取消触发 onCancel', async () => {
    const w = await openPicker({ type: 'date', modelValue: '2026-06-15' })
    expect(ymd(await confirm(w))).toBe('2026-6-15')
    expect(w.emitted('update:modelValue')).toBeTruthy()
    const w2 = await openPicker({ type: 'date' })
    await w2.find('.see-datetime-picker__toolbar-btn--cancel').trigger('click')
    expect(w2.emitted('onCancel')).toBeTruthy()
  })

  it('触发区与工具栏按钮具有 button 语义，禁用触发区移出 Tab 顺序', async () => {
    const w = await openPicker({ type: 'date' })
    expect(w.find('.see-datetime-picker').attributes('role')).toBe('button')
    expect(w.find('.see-datetime-picker__toolbar-btn--confirm').attributes('role')).toBe('button')
    const d = mount(SeeDatetimePicker, { props: { isDisabled: true } })
    expect(d.find('.see-datetime-picker').attributes('tabindex')).toBe('-1')
  })

  it('minDate 晚于 maxDate 时交换两者', async () => {
    const w = await openPicker({ type: 'date', modelValue: '2026-06-15', minDate: '2026-12-01', maxDate: '2026-01-01' })
    expect(optionCounts(w)[1]).toBe(12)
    expect(ymd(await confirm(w))).toBe('2026-6-15')
  })

  it('非法 minDate 回退为默认最小日期', async () => {
    const w = await openPicker({ type: 'date', modelValue: '2020-06-15', minDate: 'not-a-date' })
    expect(ymd(await confirm(w))).toBe('2020-6-15')
  })

  it('modelValue 超出范围时滚轮显示收敛后的值', async () => {
    const w = await openPicker({ type: 'date', modelValue: '2010-01-01', minDate: '2026-01-01', maxDate: '2026-12-31' })
    expect(selected(w)).toEqual(['2026', '01', '01'])
  })

  it('日期超出当月天数时收敛到当月最后一天', async () => {
    const w = await openPicker({ type: 'date', modelValue: '2026-02-31' })
    expect(ymd(await confirm(w))).toBe('2026-2-28')
  })

  it('time 模式解析 HH:mm 字符串', async () => {
    const w = await openPicker({ type: 'time', modelValue: '10:30' })
    expect(hm(await confirm(w))).toBe('10:30')
  })

  it('month-day 模式保留 MM-DD 字符串的月和日', async () => {
    const w = await openPicker({ type: 'month-day', modelValue: '03-05' })
    const d = await confirm(w)
    expect([d.getMonth() + 1, d.getDate()].join('-')).toBe('3-5')
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeeDatetimePicker, { props: { type: 'date' } })
    w.find('.see-datetime-picker').element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()
    expect(w.find('.see-datetime-picker__popup').exists()).toBe(false)
  })
})
