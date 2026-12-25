import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTaskCard from '../../uni_modules/see-u-ui/components/see-task-card/see-task-card.vue'

const base = {
  title: '浏览 3 个商品',
  desc: '每日 0 点刷新',
  rewardText: '+20 积分',
  current: 1,
  target: 3
}

describe('SeeTaskCard', () => {
  it('renders title, reward, desc and progress', () => {
    const wrapper = mount(SeeTaskCard, { props: base })
    expect(wrapper.find('.see-task-card__title').text()).toBe('浏览 3 个商品')
    expect(wrapper.find('.see-task-card__reward').text()).toBe('+20 积分')
    expect(wrapper.find('.see-task-card__desc').text()).toBe('每日 0 点刷新')
    expect(wrapper.find('.see-task-card__progress-text').text()).toBe('1/3')
    expect(wrapper.find('.see-task-card__bar').attributes('style')).toContain('width: 33%')
    expect(wrapper.find('.see-task-card__track').attributes('aria-valuenow')).toBe('33')
    expect(wrapper.classes()).toContain('see-task-card--todo')
    expect((wrapper.vm as any).status).toBe('todo')
    expect((wrapper.vm as any).current).toBe(1)
    expect((wrapper.vm as any).percent).toBe(33)
    const empty = mount(SeeTaskCard, { props: { title: '完善资料' } })
    expect(empty.find('.see-task-card__progress').exists()).toBe(false)
    expect(empty.find('.see-task-card__reward').exists()).toBe(false)
    expect(empty.find('.see-task-card__desc').exists()).toBe(false)
  })

  it('clamps progress and handles non-finite values', () => {
    const neg = mount(SeeTaskCard, { props: { ...base, current: -2, target: -3 } })
    expect((neg.vm as any).current).toBe(0)
    expect((neg.vm as any).percent).toBe(0)
    expect(neg.find('.see-task-card__progress').exists()).toBe(false)
    const frac = mount(SeeTaskCard, { props: { ...base, current: 2.9, target: 3.7 } })
    expect((frac.vm as any).current).toBe(2)
    expect(frac.find('.see-task-card__progress-text').text()).toBe('2/3')
    const over = mount(SeeTaskCard, { props: { ...base, current: 8, target: 3 } })
    expect((over.vm as any).percent).toBe(100)
    expect(over.find('.see-task-card__progress-text').text()).toBe('3/3')
    expect(over.find('.see-task-card__bar').attributes('style')).toContain('width: 100%')
    const bad = mount(SeeTaskCard, { props: { ...base, current: Number.NaN, target: Number.POSITIVE_INFINITY } })
    expect((bad.vm as any).current).toBe(0)
    expect((bad.vm as any).percent).toBe(0)
    expect(bad.find('.see-task-card__progress').exists()).toBe(false)
    const badCurrent = mount(SeeTaskCard, { props: { ...base, current: Number.NaN } })
    expect(badCurrent.find('.see-task-card__progress-text').text()).toBe('0/3')
  })

  it('action button emits status without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeTaskCard, { props: base })
    await wrapper.find('.see-task-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['todo']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const doing = mount(SeeTaskCard, { props: { ...base, status: 'doing' } })
    await doing.find('.see-task-card__button').trigger('tap')
    expect(doing.emitted('onAction')).toEqual([['doing']])
  })

  it('button text follows status; claimed blocks action; unknown status falls back', async () => {
    const texts = (['todo', 'doing', 'claimable', 'claimed'] as const).map((status) => {
      const wrapper = mount(SeeTaskCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-task-card--' + status)
      return wrapper.find('.see-task-card__button-text').text()
    })
    expect(new Set(texts).size).toBe(4)
    const claimable = mount(SeeTaskCard, { props: { ...base, status: 'claimable' } })
    await claimable.find('.see-task-card__button').trigger('tap')
    expect(claimable.emitted('onAction')).toEqual([['claimable']])
    const claimed = mount(SeeTaskCard, { props: { ...base, status: 'claimed' } })
    expect(claimed.find('.see-task-card__button').classes()).toContain('see-task-card__button--disabled')
    expect(claimed.find('.see-task-card__button').attributes('aria-disabled')).toBe('true')
    await claimed.find('.see-task-card__button').trigger('tap')
    expect(claimed.emitted('onAction')).toBeUndefined()
    await claimed.trigger('tap')
    expect(claimed.emitted('onClick')).toHaveLength(1)
    const unknown = mount(SeeTaskCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-task-card--todo')
    expect((unknown.vm as any).status).toBe('todo')
    const custom = mount(SeeTaskCard, { props: { ...base, buttonText: '马上做' } })
    expect(custom.find('.see-task-card__button-text').text()).toBe('马上做')
  })

  it('hidden button and disabled block actions', async () => {
    const hidden = mount(SeeTaskCard, { props: { ...base, isShowButton: false } })
    expect(hidden.find('.see-task-card__button').exists()).toBe(false)
    const wrapper = mount(SeeTaskCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-task-card--disabled')
    expect(wrapper.find('.see-task-card__button').classes()).toContain('see-task-card__button--disabled')
    await wrapper.find('.see-task-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const aria = mount(SeeTaskCard, { props: { ...base, ariaLabel: '每日任务' } })
    expect(aria.attributes('aria-label')).toBe('每日任务')
    const auto = mount(SeeTaskCard, { props: base })
    expect(auto.attributes('aria-label')).toContain('浏览 3 个商品')
    expect(auto.attributes('aria-label')).toContain('+20 积分')
  })
})
