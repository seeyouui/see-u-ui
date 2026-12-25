import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeGymCard from '../../uni_modules/see-u-ui/components/see-gym-card/see-gym-card.vue'

describe('SeeGymCard (MP-WEIXIN)', () => {
  it('renders active gym card with detail and book buttons and switches statuses', async () => {
    const wrapper = mount(SeeGymCard, {
      props: {
        venue: 'MP 星动健身（科技园店）',
        plan: '年卡会员',
        cardCode: 'GYM2026120001',
        coach: '李教练',
        period: '2026-01-01 至 2026-12-31',
        remaining: 365,
        remainingUnit: 'days',
        location: '3F 力量区',
        status: 'active'
      }
    })
    expect((wrapper.vm as any).status).toBe('active')
    expect(wrapper.find('.see-gym-card__status').text()).toBe('生效中')
    expect(wrapper.find('.see-gym-card__no').text()).toBe('卡号 GYM2026120001')
    expect(wrapper.find('.see-gym-card__remaining-text').text()).toBe('365 天')
    let buttons = wrapper.findAll('.see-gym-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '预约'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['active']])
    expect(wrapper.emitted('onBook')).toEqual([['active']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ status: 'booked', remaining: 8, remainingUnit: 'sessions' })
    expect(wrapper.find('.see-gym-card__status').text()).toBe('已预约')
    expect(wrapper.find('.see-gym-card__remaining-text').text()).toBe('8 次')
    buttons = wrapper.findAll('.see-gym-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['取消预约', '签到'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onCancel')).toEqual([['booked']])
    expect(wrapper.emitted('onCheckIn')).toEqual([['booked']])
    await wrapper.setProps({ status: 'checkedIn' })
    expect(wrapper.find('.see-gym-card__status').text()).toBe('已签到')
    expect(wrapper.findAll('.see-gym-card__button').map((b) => b.text())).toEqual(['查看详情', '评价'])
    wrapper.unmount()
  })

  it('renders completed, expired and frozen cards with review, renew and unfreeze buttons', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeGymCard, {
      props: { venue: 'MP 星动健身', cardCode: 'GYM2026120002', remaining: '不限次', status: 'completed' }
    })
    expect(wrapper.find('.see-gym-card__status').text()).toBe('已完成')
    expect(wrapper.find('.see-gym-card__remaining-text').text()).toBe('不限次')
    let buttons = wrapper.findAll('.see-gym-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '评价'])
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onReview')).toEqual([['completed']])
    await wrapper.setProps({ status: 'expired', remaining: 0 })
    expect(wrapper.find('.see-gym-card__status').text()).toBe('已过期')
    expect(wrapper.find('.see-gym-card__remaining-text').text()).toBe('0 次')
    buttons = wrapper.findAll('.see-gym-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '续费'])
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onRenew')).toEqual([['expired']])
    await wrapper.setProps({ status: 'frozen' })
    expect(wrapper.find('.see-gym-card__status').text()).toBe('已冻结')
    buttons = wrapper.findAll('.see-gym-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '解冻'])
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onUnfreeze')).toEqual([['frozen']])
    await wrapper.find('.see-gym-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['GYM2026120002']])
    await wrapper.setProps({ isDisabled: true })
    await wrapper.findAll('.see-gym-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onUnfreeze')).toHaveLength(1)
    expect(wrapper.find('.see-gym-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
