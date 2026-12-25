import { describe, it, expect } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeCheckIn from '../../uni_modules/see-u-ui/components/see-check-in/see-check-in.vue'

const week = [
  { label: '周一', isChecked: true },
  { label: '周二', isChecked: true },
  { label: '周三', isToday: true, reward: '+3' },
  { reward: '+4' }
]

describe('SeeCheckIn', () => {
  it('renders title, streak, days, rewards and fallback day labels', () => {
    const wrapper = mount(SeeCheckIn, { props: { streak: 2, days: week, tip: '连续签到有礼' } })
    expect(wrapper.find('.see-check-in__title').text().length).toBeGreaterThan(0)
    expect(wrapper.find('.see-check-in__streak').text()).toContain('2')
    const days = wrapper.findAll('.see-check-in__day')
    expect(days).toHaveLength(4)
    expect(days[0].classes()).toContain('see-check-in__day--checked')
    expect(days[0].find('.see-check-in__dot-text').text()).toBe('✓')
    expect(days[2].classes()).toContain('see-check-in__day--today')
    expect(days[2].find('.see-check-in__dot-text').text()).toBe('+3')
    expect(days[3].find('.see-check-in__label').text()).toContain('4')
    expect(wrapper.find('.see-check-in__tip').text()).toBe('连续签到有礼')
    expect((wrapper.vm as any).streak).toBe(2)
    expect((wrapper.vm as any).checkedCount).toBe(2)
  })

  it('check-in button emits onCheckIn; checked today shows checked state and blocks emit', async () => {
    const wrapper = mount(SeeCheckIn, { props: { buttonText: '立即签到' } })
    expect(wrapper.find('.see-check-in__button-text').text()).toBe('立即签到')
    await wrapper.find('.see-check-in__button').trigger('tap')
    expect(wrapper.emitted('onCheckIn')).toHaveLength(1)
    const done = mount(SeeCheckIn, { props: { isCheckedToday: true, checkedText: '明天再来' } })
    expect(done.find('.see-check-in__button').classes()).toContain('see-check-in__button--checked')
    expect(done.find('.see-check-in__button-text').text()).toBe('明天再来')
    expect((done.vm as any).buttonLabel).toBe('明天再来')
    await done.find('.see-check-in__button').trigger('tap')
    expect(done.emitted('onCheckIn')).toBeUndefined()
  })

  it('day click emits index; disabled blocks button and day clicks', async () => {
    const wrapper = mount(SeeCheckIn, { props: { days: week } })
    await wrapper.findAll('.see-check-in__day')[2].trigger('tap')
    expect(wrapper.emitted('onDayClick')).toEqual([[2]])
    const disabled = mount(SeeCheckIn, { props: { days: week, isDisabled: true, ariaLabel: '签到卡片' } })
    expect(disabled.classes()).toContain('see-check-in--disabled')
    expect(disabled.attributes('aria-label')).toBe('签到卡片')
    await disabled.find('.see-check-in__button').trigger('tap')
    await disabled.findAll('.see-check-in__day')[1].trigger('tap')
    expect(disabled.emitted('onCheckIn')).toBeUndefined()
    expect(disabled.emitted('onDayClick')).toBeUndefined()
  })

  it('invalid streak and days fall back safely; custom title', () => {
    const wrapper = mount(SeeCheckIn, { props: { title: '签到领积分', streak: -3 as any, days: null as any } })
    expect(wrapper.find('.see-check-in__title').text()).toBe('签到领积分')
    expect((wrapper.vm as any).streak).toBe(0)
    expect(wrapper.find('.see-check-in__days').exists()).toBe(false)
    expect(wrapper.find('.see-check-in__tip').exists()).toBe(false)
  })
})

describe('SeeCheckIn regressions', () => {
  const pressKey = async (el: Element, key: string, extra: Record<string, unknown> = {}) => {
    const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })
    el.dispatchEvent(ev)
    await nextTick()
    return ev
  }

  it('makes the check-in button and day items focusable with button semantics', () => {
    const wrapper = mount(SeeCheckIn, { props: { days: week } })
    expect(wrapper.find('.see-check-in__button').attributes('tabindex')).toBe('0')
    const days = wrapper.findAll('.see-check-in__day')
    expect(days.map((d) => d.attributes('tabindex'))).toEqual(['0', '0', '0', '0'])
    expect(days.map((d) => d.attributes('role'))).toEqual(['button', 'button', 'button', 'button'])
    expect(days[1].attributes('aria-label')).toBe('周二')
  })

  it('removes the button from the tab order when checked today or disabled, and day items when disabled', () => {
    const done = mount(SeeCheckIn, { props: { days: week, isCheckedToday: true } })
    expect(done.find('.see-check-in__button').attributes('tabindex')).toBe('-1')
    expect(done.findAll('.see-check-in__day')[0].attributes('tabindex')).toBe('0')
    const dis = mount(SeeCheckIn, { props: { days: week, isDisabled: true } })
    expect(dis.find('.see-check-in__button').attributes('tabindex')).toBe('-1')
    for (const d of dis.findAll('.see-check-in__day')) {
      expect(d.attributes('tabindex')).toBe('-1')
      expect(d.attributes('aria-disabled')).toBe('true')
    }
  })

  it('checks in and clicks a day with Enter or Space, preventing the Space default', async () => {
    const wrapper = mount(SeeCheckIn, { props: { days: week } })
    const ev = await pressKey(wrapper.find('.see-check-in__button').element, ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(wrapper.emitted('onCheckIn')).toHaveLength(1)
    await pressKey(wrapper.findAll('.see-check-in__day')[2].element, 'Enter')
    expect(wrapper.emitted('onDayClick')).toEqual([[2]])
    await pressKey(wrapper.findAll('.see-check-in__day')[2].element, 'a')
    expect(wrapper.emitted('onDayClick')).toHaveLength(1)
    expect(wrapper.emitted('onCheckIn')).toHaveLength(1)
  })

  it('ignores repeated activation keys and blocks keyboard activation when checked today or disabled', async () => {
    const wrapper = mount(SeeCheckIn, { props: { days: week } })
    await pressKey(wrapper.find('.see-check-in__button').element, 'Enter', { repeat: true })
    await pressKey(wrapper.findAll('.see-check-in__day')[0].element, ' ', { repeat: true })
    expect(wrapper.emitted('onCheckIn')).toBeUndefined()
    expect(wrapper.emitted('onDayClick')).toBeUndefined()
    await pressKey(wrapper.find('.see-check-in__button').element, 'Enter')
    expect(wrapper.emitted('onCheckIn')).toHaveLength(1)
    const done = mount(SeeCheckIn, { props: { days: week, isCheckedToday: true } })
    await pressKey(done.find('.see-check-in__button').element, 'Enter')
    expect(done.emitted('onCheckIn')).toBeUndefined()
    const dis = mount(SeeCheckIn, { props: { days: week, isDisabled: true } })
    await pressKey(dis.find('.see-check-in__button').element, ' ')
    await pressKey(dis.findAll('.see-check-in__day')[1].element, 'Enter')
    expect(dis.emitted('onCheckIn')).toBeUndefined()
    expect(dis.emitted('onDayClick')).toBeUndefined()
  })

  it('skips null or non-object day entries and renders nothing for non-array days', async () => {
    for (const days of [null, 'abc', { 0: 1 }, 3]) {
      const wrapper = mount(SeeCheckIn, { props: { days } as any })
      expect(wrapper.findAll('.see-check-in__day'), String(days)).toHaveLength(0)
    }
    const wrapper = mount(SeeCheckIn, { props: { days: [null, week[0], undefined, 'x', week[2]] } as any })
    const days = wrapper.findAll('.see-check-in__day')
    expect(days).toHaveLength(2)
    expect(days[1].classes()).toContain('see-check-in__day--today')
    await days[1].trigger('tap')
    expect(wrapper.emitted('onDayClick')).toEqual([[1]])
    expect((wrapper.vm as any).checkedCount).toBe(1)
  })

  it('normalizes invalid streak values', () => {
    for (const [streak, expected] of [
      [NaN, 0],
      [Infinity, 0],
      [-Infinity, 0],
      [-3, 0],
      [2.7, 2],
      ['3', 3]
    ] as [unknown, number][]) {
      const wrapper = mount(SeeCheckIn, { props: { streak } as any })
      expect((wrapper.vm as any).streak, String(streak)).toBe(expected)
    }
  })
})
