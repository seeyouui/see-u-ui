import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeMemberCard from '../../uni_modules/see-u-ui/components/see-member-card/see-member-card.vue'

describe('SeeMemberCard', () => {
  it('renders level, name, formatted points, expiry and growth progress', () => {
    const wrapper = mount(SeeMemberCard, {
      props: {
        level: '黄金会员',
        name: 'See 用户',
        points: 1234567,
        growth: 680,
        nextGrowth: 1000,
        expireText: '有效期至 2027-12-31'
      }
    })
    expect(wrapper.find('.see-member-card__level').text()).toBe('黄金会员')
    expect(wrapper.find('.see-member-card__name').text()).toBe('See 用户')
    expect(wrapper.find('.see-member-card__points-value').text()).toBe('1,234,567')
    expect(wrapper.find('.see-member-card__expire').text()).toBe('有效期至 2027-12-31')
    expect(wrapper.find('.see-member-card__growth-text').text()).toContain('680/1000')
    expect(wrapper.find('.see-member-card__fill').attributes('style')).toContain('width: 68%')
    expect((wrapper.vm as any).progress).toBe(68)
    expect((wrapper.vm as any).formattedPoints).toBe('1,234,567')
    expect(wrapper.classes()).toContain('see-member-card--gold')
  })

  it('clamps progress, hides growth when nextGrowth is 0, uses built-in level', () => {
    const over = mount(SeeMemberCard, { props: { growth: 1500, nextGrowth: 1000 } })
    expect((over.vm as any).progress).toBe(100)
    expect(over.find('.see-member-card__level').text().length).toBeGreaterThan(0)
    const none = mount(SeeMemberCard, { props: { growth: 10 } })
    expect(none.find('.see-member-card__growth').exists()).toBe(false)
    expect((none.vm as any).progress).toBe(0)
    const negative = mount(SeeMemberCard, { props: { growth: -5, nextGrowth: 100 } })
    expect((negative.vm as any).progress).toBe(0)
  })

  it('action emits onAction without onClick, card emits onClick', async () => {
    const wrapper = mount(SeeMemberCard, { props: { actionText: '查看权益' } })
    expect(wrapper.find('.see-member-card__action-text').text()).toBe('查看权益')
    await wrapper.find('.see-member-card__action').trigger('tap')
    expect(wrapper.emitted('onAction')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('disabled blocks click and action; themes and hidden action', async () => {
    const wrapper = mount(SeeMemberCard, { props: { isDisabled: true, theme: 'dark' } })
    expect(wrapper.classes()).toContain('see-member-card--dark')
    expect(wrapper.classes()).toContain('see-member-card--disabled')
    await wrapper.trigger('tap')
    await wrapper.find('.see-member-card__action').trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    expect(wrapper.emitted('onAction')).toBeUndefined()
    const unknown = mount(SeeMemberCard, { props: { theme: 'neon' as any, isAction: false } })
    expect(unknown.classes()).toContain('see-member-card--gold')
    expect(unknown.find('.see-member-card__action').exists()).toBe(false)
  })
})
