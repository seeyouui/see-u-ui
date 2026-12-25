import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePointsCard from '../../uni_modules/see-u-ui/components/see-points-card/see-points-card.vue'

const base = {
  points: 12800,
  levelText: '黄金会员',
  expiringPoints: 300,
  expireText: '2026-12-31 到期',
  nextLevelPoints: 20000
}

describe('SeePointsCard', () => {
  it('renders title, points, level, expiring points and progress', () => {
    const wrapper = mount(SeePointsCard, { props: base })
    expect(wrapper.find('.see-points-card__title').text()).toBe('My Points')
    expect(wrapper.find('.see-points-card__points').text()).toBe('12,800')
    expect(wrapper.text()).toContain('黄金会员')
    expect(wrapper.find('.see-points-card__value--warn').text()).toBe('300 pts')
    expect(wrapper.text()).toContain('2026-12-31 到期')
    expect(wrapper.find('.see-points-card__bar').attributes('style')).toContain('width: 64%')
    expect(wrapper.find('.see-points-card__progress-text').text()).toBe('7,200 pts to next level')
    expect(wrapper.classes()).toContain('see-points-card--active')
    const vm = wrapper.vm as any
    expect(vm.status).toBe('active')
    expect(vm.points).toBe(12800)
    expect(vm.expiringPoints).toBe(300)
    expect(vm.percent).toBe(64)
    const custom = mount(SeePointsCard, { props: { ...base, title: '积分账户' } })
    expect(custom.find('.see-points-card__title').text()).toBe('积分账户')
  })

  it('hides optional rows and progress when not provided', () => {
    const wrapper = mount(SeePointsCard, { props: { points: 10 } })
    expect(wrapper.findAll('.see-points-card__row')).toHaveLength(0)
    expect(wrapper.find('.see-points-card__expire').exists()).toBe(false)
    expect(wrapper.find('.see-points-card__progress').exists()).toBe(false)
    expect((wrapper.vm as any).percent).toBe(0)
    const zeroExpiring = mount(SeePointsCard, { props: { points: 10, expiringPoints: -5 } })
    expect(zeroExpiring.find('.see-points-card__value--warn').exists()).toBe(false)
  })

  it('normalizes counts and clamps progress', () => {
    const points = (props: Record<string, any>) => mount(SeePointsCard, { props }).find('.see-points-card__points').text()
    expect(points({ points: 1234.9 })).toBe('1,234')
    expect(points({ points: '2500000' })).toBe('2,500,000')
    expect(points({ points: -3 })).toBe('0')
    expect(points({ points: Number.NaN })).toBe('0')
    expect(points({ points: Number.POSITIVE_INFINITY })).toBe('0')
    expect(points({ points: 'abc' })).toBe('0')
    const over = mount(SeePointsCard, { props: { points: 25000, nextLevelPoints: 20000 } })
    expect((over.vm as any).percent).toBe(100)
    expect(over.find('.see-points-card__progress-text').text()).toBe('Next level reached')
    const badNext = mount(SeePointsCard, { props: { points: 100, nextLevelPoints: Number.NaN } })
    expect(badNext.find('.see-points-card__progress').exists()).toBe(false)
    const frac = mount(SeePointsCard, { props: { points: 1, nextLevelPoints: 3 } })
    expect((frac.vm as any).percent).toBe(33)
  })

  it('buttons emit without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeePointsCard, { props: base })
    await wrapper.find('.see-points-card__button--primary').trigger('tap')
    expect(wrapper.emitted('onRedeem')).toEqual([[12800]])
    await wrapper.find('.see-points-card__button--plain').trigger('tap')
    expect(wrapper.emitted('onDetail')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('frozen and expired block redeem; unknown status falls back', async () => {
    const statuses = ['active', 'frozen', 'expired'] as const
    const texts = statuses.map((status) => {
      const wrapper = mount(SeePointsCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-points-card--' + status)
      return wrapper.find('.see-points-card__status').text()
    })
    expect(new Set(texts).size).toBe(3)
    for (const status of ['frozen', 'expired'] as const) {
      const wrapper = mount(SeePointsCard, { props: { ...base, status } })
      const redeem = wrapper.find('.see-points-card__button--primary')
      expect(redeem.classes()).toContain('see-points-card__button--disabled')
      expect(redeem.attributes('aria-disabled')).toBe('true')
      await redeem.trigger('tap')
      expect(wrapper.emitted('onRedeem')).toBeUndefined()
      await wrapper.find('.see-points-card__button--plain').trigger('tap')
      expect(wrapper.emitted('onDetail')).toHaveLength(1)
    }
    const unknown = mount(SeePointsCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-points-card--active')
    expect((unknown.vm as any).status).toBe('active')
    const custom = mount(SeePointsCard, { props: { ...base, redeemText: '换礼品', detailText: '记录' } })
    expect(custom.find('.see-points-card__button--primary').text()).toBe('换礼品')
    expect(custom.find('.see-points-card__button--plain').text()).toBe('记录')
  })

  it('hidden buttons, disabled state and aria label', async () => {
    const hidden = mount(SeePointsCard, { props: { ...base, isShowRedeem: false, isShowDetail: false } })
    expect(hidden.find('.see-points-card__footer').exists()).toBe(false)
    const onlyDetail = mount(SeePointsCard, { props: { ...base, isShowRedeem: false } })
    expect(onlyDetail.find('.see-points-card__button--primary').exists()).toBe(false)
    expect(onlyDetail.find('.see-points-card__button--plain').exists()).toBe(true)
    const wrapper = mount(SeePointsCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-points-card--disabled')
    await wrapper.find('.see-points-card__button--primary').trigger('tap')
    await wrapper.find('.see-points-card__button--plain').trigger('tap')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onRedeem')).toBeUndefined()
    expect(wrapper.emitted('onDetail')).toBeUndefined()
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const aria = mount(SeePointsCard, { props: { ...base, ariaLabel: '我的积分账户' } })
    expect(aria.attributes('aria-label')).toBe('我的积分账户')
    const auto = mount(SeePointsCard, { props: base })
    expect(auto.attributes('aria-label')).toContain('12,800')
    expect(auto.attributes('aria-label')).toContain('Active')
  })
})
