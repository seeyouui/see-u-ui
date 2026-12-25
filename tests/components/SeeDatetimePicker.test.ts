import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeDatetimePicker from '../../uni_modules/see-u-ui/components/see-datetime-picker/see-datetime-picker.vue'

describe('SeeDatetimePicker', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders placeholder when empty', () => {
    const wrapper = mount(SeeDatetimePicker, {
      props: { placeholder: '请选择日期', type: 'date' }
    })
    expect(wrapper.text()).toContain('请选择日期')
  })

  it('shows formatted value for date modelValue', () => {
    const wrapper = mount(SeeDatetimePicker, {
      props: { type: 'date', modelValue: new Date(2024, 0, 15) }
    })
    const text = wrapper.text()
    expect(text.includes('2024') || text.includes('01') || text.includes('15')).toBe(true)
  })

  it('opens popup on click', async () => {
    const wrapper = mount(SeeDatetimePicker, { props: { type: 'date' } })
    await wrapper.find('.see-datetime-picker').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-datetime-picker__overlay').exists()).toBe(true)
  })

  it('does not open when disabled', async () => {
    const wrapper = mount(SeeDatetimePicker, {
      props: { type: 'date', isDisabled: true }
    })
    await wrapper.find('.see-datetime-picker').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-datetime-picker__overlay').exists()).toBe(false)
  })

  it('cancel emits onCancel', async () => {
    const wrapper = mount(SeeDatetimePicker, { props: { type: 'date' } })
    await wrapper.find('.see-datetime-picker').trigger('click')
    await nextTick()
    await wrapper.find('.see-datetime-picker__toolbar-btn--cancel').trigger('click')
    expect(wrapper.emitted('onCancel')).toBeTruthy()
  })

  it('confirm emits update:modelValue and onConfirm', async () => {
    const wrapper = mount(SeeDatetimePicker, {
      props: { type: 'date', modelValue: new Date(2024, 5, 1) }
    })
    await wrapper.find('.see-datetime-picker').trigger('click')
    await nextTick()
    vi.advanceTimersByTime(50)
    await nextTick()
    await wrapper.find('.see-datetime-picker__toolbar-btn--confirm').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('onConfirm')).toBeTruthy()
  })

  it('exposes open/close', () => {
    const wrapper = mount(SeeDatetimePicker, { props: { type: 'time' } })
    const vm = wrapper.vm as any
    expect(typeof vm.open).toBe('function')
    expect(typeof vm.close).toBe('function')
  })

  it('applies size class', () => {
    const wrapper = mount(SeeDatetimePicker, { props: { type: 'date', size: 'small' } })
    expect(wrapper.find('.see-datetime-picker').classes()).toContain('see-datetime-picker--small')
  })
})

describe('SeeDatetimePicker keyboard, a11y and date edge cases', () => {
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

  const fire = async (el: { element: Element }, key: string, repeat = false) => {
    const ev = new KeyboardEvent('keydown', { key, repeat, bubbles: true, cancelable: true })
    el.element.dispatchEvent(ev)
    await nextTick()
    return ev
  }

  it('gives the trigger button semantics, aria-expanded and a tabindex', async () => {
    const w = mount(SeeDatetimePicker, { props: { type: 'date' } })
    const trigger = w.find('.see-datetime-picker')
    expect(trigger.attributes('role')).toBe('button')
    expect(trigger.attributes('tabindex')).toBe('0')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    ;(w.vm as unknown as { open: () => void }).open()
    await nextTick()
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(w.find('.see-datetime-picker__popup').attributes('role')).toBe('dialog')
    expect(w.find('.see-datetime-picker__toolbar-btn--cancel').attributes('role')).toBe('button')
    expect(w.find('.see-datetime-picker__toolbar-btn--confirm').attributes('tabindex')).toBe('0')
    w.unmount()
  })

  it('removes a disabled or readonly trigger from the tab order', () => {
    const a = mount(SeeDatetimePicker, { props: { isDisabled: true } })
    expect(a.find('.see-datetime-picker').attributes('tabindex')).toBe('-1')
    expect(a.find('.see-datetime-picker').attributes('aria-disabled')).toBe('true')
    const b = mount(SeeDatetimePicker, { props: { isReadonly: true } })
    expect(b.find('.see-datetime-picker').attributes('tabindex')).toBe('-1')
  })

  it('opens with Enter or Space on the trigger and ignores repeated keydown', async () => {
    const w = mount(SeeDatetimePicker, { props: { type: 'date' } })
    await fire(w.find('.see-datetime-picker'), 'Enter', true)
    expect(w.find('.see-datetime-picker__popup').exists()).toBe(false)
    const ev = await fire(w.find('.see-datetime-picker'), ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(w.find('.see-datetime-picker__popup').exists()).toBe(true)
    w.unmount()
  })

  it('does not open a disabled trigger from the keyboard', async () => {
    const w = mount(SeeDatetimePicker, { props: { isDisabled: true } })
    await fire(w.find('.see-datetime-picker'), 'Enter')
    expect(w.find('.see-datetime-picker__popup').exists()).toBe(false)
  })

  it('confirms and cancels from the toolbar with the keyboard', async () => {
    const w = await openPicker({ type: 'date', modelValue: '2026-06-15' })
    await fire(w.find('.see-datetime-picker__toolbar-btn--confirm'), 'Enter')
    expect(ymd(w.emitted('onConfirm')?.[0]?.[0] as Date)).toBe('2026-6-15')
    expect(w.find('.see-datetime-picker__popup').exists()).toBe(false)
    const w2 = await openPicker({ type: 'date', modelValue: '2026-06-15' })
    await fire(w2.find('.see-datetime-picker__toolbar-btn--cancel'), ' ')
    expect(w2.emitted('onCancel')).toBeTruthy()
    expect(w2.find('.see-datetime-picker__popup').exists()).toBe(false)
  })

  it('cancels on Escape inside the popup', async () => {
    const w = await openPicker({ type: 'date', modelValue: '2026-06-15' })
    await fire(w.find('.see-datetime-picker__popup'), 'Escape')
    expect(w.emitted('onCancel')).toBeTruthy()
    expect(w.find('.see-datetime-picker__popup').exists()).toBe(false)
  })

  it('swaps minDate and maxDate when minDate is later, keeping the month column usable', async () => {
    const w = await openPicker({ type: 'date', modelValue: '2026-06-15', minDate: '2026-12-01', maxDate: '2026-01-01' })
    expect(optionCounts(w)[1]).toBe(12)
    expect(selected(w)).toEqual(['2026', '06', '15'])
    expect(ymd(await confirm(w))).toBe('2026-6-15')
  })

  it('ignores an invalid minDate or maxDate instead of treating it as today', async () => {
    const a = await openPicker({ type: 'date', modelValue: '2020-06-15', minDate: 'not-a-date' })
    expect(ymd(await confirm(a))).toBe('2020-6-15')
    const b = await openPicker({ type: 'date', modelValue: '2030-06-15', maxDate: 'garbage' })
    expect(ymd(await confirm(b))).toBe('2030-6-15')
  })

  it('shows the clamped value on the wheels when modelValue is outside minDate and maxDate', async () => {
    const a = await openPicker({ type: 'date', modelValue: '2010-01-01', minDate: '2026-01-01', maxDate: '2026-12-31' })
    expect(selected(a)).toEqual(['2026', '01', '01'])
    const b = await openPicker({ type: 'date', modelValue: '2030-01-01', minDate: '2026-01-01', maxDate: '2026-12-31' })
    expect(selected(b)).toEqual(['2026', '12', '31'])
  })

  it('clamps a day that overflows its month instead of rolling into the next month', async () => {
    const a = await openPicker({ type: 'date', modelValue: '2026-02-31' })
    expect(selected(a)).toEqual(['2026', '02', '28'])
    expect(ymd(await confirm(a))).toBe('2026-2-28')
    const b = await openPicker({ type: 'date', modelValue: '2024-02-30' })
    expect(ymd(await confirm(b))).toBe('2024-2-29')
    const c = await openPicker({ type: 'date', modelValue: '2024-02-29' })
    expect(ymd(await confirm(c))).toBe('2024-2-29')
  })

  it('falls back to today when modelValue is an invalid Date', async () => {
    const w = await openPicker({ type: 'date', modelValue: new Date('x') })
    expect(optionCounts(w)[2]).toBeGreaterThan(0)
    const d = await confirm(w)
    expect(Number.isNaN(d.getTime())).toBe(false)
  })

  it('parses HH:mm strings in time mode', async () => {
    const w = await openPicker({ type: 'time', modelValue: '10:30' })
    expect(selected(w)).toEqual(['10', '30'])
    expect(hm(await confirm(w))).toBe('10:30')
  })

  it('keeps month and day for MM-DD strings in month-day mode', async () => {
    const w = await openPicker({ type: 'month-day', modelValue: '03-05' })
    expect(selected(w)).toEqual(['03', '05'])
    const d = await confirm(w)
    expect([d.getMonth() + 1, d.getDate()].join('-')).toBe('3-5')
  })
})
