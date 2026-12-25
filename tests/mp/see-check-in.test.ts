/**
 * SeeCheckIn 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、签到按钮与日期项的 role/tabindex/aria-disabled、已签到与禁用守卫、非数组 days 与 null 条目
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCheckIn from '../../uni_modules/see-u-ui/components/see-check-in/see-check-in.vue'

const week = [{ label: '周一', isChecked: true }, { label: '周二', isToday: true, reward: '+3' }, { reward: '+4' }]

describe('SeeCheckIn (MP-WEIXIN)', () => {
  it('渲染日期，点击签到按钮与日期项分别触发事件', async () => {
    const w = mount(SeeCheckIn, { props: { streak: 1, days: week } })
    expect(w.find('.see-check-in').attributes('role')).toBe('region')
    expect(w.findAll('.see-check-in__day')).toHaveLength(3)
    await w.find('.see-check-in__button').trigger('tap')
    expect(w.emitted('onCheckIn')).toHaveLength(1)
    await w.findAll('.see-check-in__day')[1].trigger('tap')
    expect(w.emitted('onDayClick')).toEqual([[1]])
  })

  it('签到按钮与日期项可聚焦并带有按钮语义', () => {
    const w = mount(SeeCheckIn, { props: { days: week } })
    expect(w.find('.see-check-in__button').attributes('tabindex')).toBe('0')
    const days = w.findAll('.see-check-in__day')
    for (const d of days) {
      expect(d.attributes('role')).toBe('button')
      expect(d.attributes('tabindex')).toBe('0')
    }
    expect(days[0].attributes('aria-label')).toBe('周一')
    expect(days[2].attributes('aria-label')).toContain('3')
  })

  it('今日已签到或禁用时按钮移出 Tab 顺序且不触发 onCheckIn', async () => {
    const done = mount(SeeCheckIn, { props: { days: week, isCheckedToday: true } })
    expect(done.find('.see-check-in__button').attributes('tabindex')).toBe('-1')
    expect(done.find('.see-check-in__button').attributes('aria-disabled')).toBe('true')
    await done.find('.see-check-in__button').trigger('tap')
    expect(done.emitted('onCheckIn')).toBeUndefined()
    const dis = mount(SeeCheckIn, { props: { days: week, isDisabled: true } })
    expect(dis.find('.see-check-in__button').attributes('tabindex')).toBe('-1')
    for (const d of dis.findAll('.see-check-in__day')) {
      expect(d.attributes('tabindex')).toBe('-1')
      expect(d.attributes('aria-disabled')).toBe('true')
    }
    await dis.find('.see-check-in__button').trigger('tap')
    await dis.findAll('.see-check-in__day')[0].trigger('tap')
    expect(dis.emitted('onCheckIn')).toBeUndefined()
    expect(dis.emitted('onDayClick')).toBeUndefined()
  })

  it('days 非数组时不渲染日期，null 或非对象条目被忽略', async () => {
    for (const days of [null, 'abc', { 0: 1 }, 3]) {
      const w = mount(SeeCheckIn, { props: { days } as never })
      expect(w.findAll('.see-check-in__day'), String(days)).toHaveLength(0)
    }
    const w = mount(SeeCheckIn, { props: { days: [null, week[0], 'x', week[1]] } as never })
    const days = w.findAll('.see-check-in__day')
    expect(days).toHaveLength(2)
    expect(days[0].find('.see-check-in__label').text()).toBe('周一')
    await days[1].trigger('tap')
    expect(w.emitted('onDayClick')).toEqual([[1]])
    expect((w.vm as any).checkedCount).toBe(1)
  })
})
