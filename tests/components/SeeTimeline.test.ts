import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTimeline from '../../uni_modules/see-u-ui/components/see-timeline/see-timeline.vue'

const items = [
  { title: '下单', time: '10:00', content: '已创建' },
  { title: '发货', time: '12:00', content: '已发出' },
  { title: '签收', time: '18:00' }
]

describe('SeeTimeline', () => {
  it('renders list role and items', () => {
    const wrapper = mount(SeeTimeline, { props: { items } })
    expect(wrapper.attributes('role')).toBe('list')
    expect(wrapper.findAll('.see-timeline__item')).toHaveLength(3)
    expect(wrapper.text()).toContain('下单')
    expect(wrapper.text()).toContain('10:00')
  })

  it('reverses items when isReverse', () => {
    const wrapper = mount(SeeTimeline, { props: { items, isReverse: true } })
    const titles = wrapper.findAll('.see-timeline__title').map((n) => n.text())
    expect(titles[0]).toBe('签收')
    expect(titles[2]).toBe('下单')
  })

  it('emits onClick with original index when reversed', async () => {
    const wrapper = mount(SeeTimeline, { props: { items, isReverse: true } })
    await wrapper.findAll('.see-timeline__item')[0].trigger('tap')
    expect(wrapper.emitted('onClick')?.[0]?.[1]).toBe(2)
  })

  it('supports hollow and icon dots', () => {
    const wrapper = mount(SeeTimeline, {
      props: {
        items: [
          { title: 'A', isHollow: true },
          { title: 'B', icon: '1' }
        ]
      }
    })
    expect(wrapper.find('.see-timeline__dot--hollow').exists()).toBe(true)
    expect(wrapper.find('.see-timeline__dot-icon').text()).toBe('1')
  })

  it('hides line on last item', () => {
    const wrapper = mount(SeeTimeline, { props: { items } })
    const last = wrapper.find('.see-timeline__item--last')
    expect(last.find('.see-timeline__line').exists()).toBe(false)
  })

  it('renders item slot', () => {
    const wrapper = mount(SeeTimeline, {
      props: { items: [{ title: 'X' }] },
      slots: {
        item: '<text class="slot-item">custom</text>'
      }
    })
    expect(wrapper.find('.slot-item').exists()).toBe(true)
  })
})
