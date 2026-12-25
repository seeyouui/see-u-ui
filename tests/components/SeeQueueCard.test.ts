import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeQueueCard from '../../uni_modules/see-u-ui/components/see-queue-card/see-queue-card.vue'

const base = {
  storeName: '海底捞 静安店',
  queueNo: 'A128',
  typeText: '小桌 1-2 人',
  currentNo: 'A120',
  ahead: 8,
  waitMinutes: 25,
  tipText: '过号请重新取号'
}

describe('SeeQueueCard', () => {
  it('renders store, number, stats, current number and tip', () => {
    const wrapper = mount(SeeQueueCard, { props: base })
    expect(wrapper.find('.see-queue-card__store').text()).toBe('海底捞 静安店')
    expect(wrapper.find('.see-queue-card__number').text()).toBe('A128')
    expect(wrapper.find('.see-queue-card__type').text()).toBe('小桌 1-2 人')
    const stats = wrapper.findAll('.see-queue-card__stat-value').map((v) => v.text())
    expect(stats).toEqual(['8', '25'])
    expect(wrapper.find('.see-queue-card__current').text()).toContain('A120')
    expect(wrapper.find('.see-queue-card__tip-text').text()).toBe('过号请重新取号')
    expect(wrapper.classes()).toContain('see-queue-card--waiting')
    expect((wrapper.vm as any).status).toBe('waiting')
    expect((wrapper.vm as any).ahead).toBe(8)
    expect((wrapper.vm as any).waitMinutes).toBe(25)
    const empty = mount(SeeQueueCard, { props: {} })
    expect(empty.find('.see-queue-card__number').text()).toBe('-')
    expect(empty.find('.see-queue-card__tip').exists()).toBe(false)
  })

  it('clamps ahead and wait minutes and handles non-finite values', () => {
    const neg = mount(SeeQueueCard, { props: { ...base, ahead: -3, waitMinutes: -1 } })
    expect((neg.vm as any).ahead).toBe(0)
    expect((neg.vm as any).waitMinutes).toBe(0)
    const frac = mount(SeeQueueCard, { props: { ...base, ahead: 3.9, waitMinutes: 10.2 } })
    expect((frac.vm as any).ahead).toBe(3)
    expect((frac.vm as any).waitMinutes).toBe(10)
    const bad = mount(SeeQueueCard, { props: { ...base, ahead: Number.NaN, waitMinutes: Number.POSITIVE_INFINITY } })
    expect((bad.vm as any).ahead).toBe(0)
    expect((bad.vm as any).waitMinutes).toBe(0)
    expect(bad.findAll('.see-queue-card__stat-value').map((v) => v.text())).toEqual(['0', '0'])
  })

  it('cancel and refresh buttons emit without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeQueueCard, { props: base })
    await wrapper.find('.see-queue-card__button--plain').trigger('tap')
    expect(wrapper.emitted('onCancel')).toHaveLength(1)
    await wrapper.findAll('.see-queue-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onRefresh')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('called keeps cancel; passed and done hide cancel; unknown status falls back', () => {
    const called = mount(SeeQueueCard, { props: { ...base, status: 'called' } })
    expect(called.classes()).toContain('see-queue-card--called')
    expect(called.find('.see-queue-card__button--plain').exists()).toBe(true)
    for (const status of ['passed', 'done'] as const) {
      const wrapper = mount(SeeQueueCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-queue-card--' + status)
      expect(wrapper.find('.see-queue-card__button--plain').exists()).toBe(false)
      expect(wrapper.find('.see-queue-card__button').exists()).toBe(true)
      expect((wrapper.vm as any).status).toBe(status)
    }
    const unknown = mount(SeeQueueCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-queue-card--waiting')
    expect((unknown.vm as any).status).toBe('waiting')
    const custom = mount(SeeQueueCard, { props: { ...base, statusText: '即将到号', cancelText: '不排了', refreshText: '更新' } })
    expect(custom.find('.see-queue-card__status').text()).toBe('即将到号')
    expect(custom.find('.see-queue-card__button-text--plain').text()).toBe('不排了')
    expect(custom.findAll('.see-queue-card__button-text')[1].text()).toBe('更新')
  })

  it('visibility props and disabled hide actions and block clicks', async () => {
    const noCancel = mount(SeeQueueCard, { props: { ...base, isShowCancel: false } })
    expect(noCancel.find('.see-queue-card__button--plain').exists()).toBe(false)
    const noRefresh = mount(SeeQueueCard, { props: { ...base, isShowRefresh: false } })
    expect(noRefresh.findAll('.see-queue-card__button')).toHaveLength(1)
    const none = mount(SeeQueueCard, { props: { ...base, isShowCancel: false, isShowRefresh: false } })
    expect(none.find('.see-queue-card__footer').exists()).toBe(false)
    const doneNone = mount(SeeQueueCard, { props: { ...base, status: 'done', isShowRefresh: false } })
    expect(doneNone.find('.see-queue-card__footer').exists()).toBe(false)
    const wrapper = mount(SeeQueueCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-queue-card--disabled')
    expect(wrapper.find('.see-queue-card__footer').exists()).toBe(false)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const aria = mount(SeeQueueCard, { props: { ...base, ariaLabel: '我的排队' } })
    expect(aria.attributes('aria-label')).toBe('我的排队')
    const auto = mount(SeeQueueCard, { props: base })
    expect(auto.attributes('aria-label')).toContain('A128')
    expect(auto.attributes('aria-label')).toContain('海底捞 静安店')
  })
})
