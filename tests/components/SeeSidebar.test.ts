import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSidebar from '../../uni_modules/see-u-ui/components/see-sidebar/see-sidebar.vue'

const items = [{ title: '分类一' }, { title: '分类二', badge: 3 }, { title: '分类三', isDisabled: true }]

describe('SeeSidebar', () => {
  it('renders items with tablist semantics', () => {
    const wrapper = mount(SeeSidebar, { props: { modelValue: 0, items } })
    expect(wrapper.find('.see-sidebar').attributes('role')).toBe('tablist')
    const tabs = wrapper.findAll('.see-sidebar__item')
    expect(tabs.length).toBe(3)
    expect(tabs[0].attributes('role')).toBe('tab')
    expect(tabs[0].attributes('aria-selected')).toBe('true')
    expect(tabs[2].attributes('aria-disabled')).toBe('true')
  })

  it('emits update and onChange when selecting another item', async () => {
    const wrapper = mount(SeeSidebar, { props: { modelValue: 0, items } })
    await wrapper.findAll('.see-sidebar__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([1])
    expect(wrapper.emitted('onChange')![0][0]).toBe(1)
  })

  it('does not change when clicking disabled or current', async () => {
    const wrapper = mount(SeeSidebar, { props: { modelValue: 0, items } })
    await wrapper.findAll('.see-sidebar__item')[0].trigger('tap')
    expect(wrapper.emitted('onChange')).toBeFalsy()
    await wrapper.findAll('.see-sidebar__item')[2].trigger('tap')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('supports named keys and badge/dot', () => {
    const named = [
      { title: '热门', name: 'hot', badge: 5 },
      { title: '新品', name: 'new', dot: true }
    ]
    const wrapper = mount(SeeSidebar, { props: { modelValue: 'hot', items: named } })
    expect(wrapper.find('.see-sidebar__badge-text').text()).toBe('5')
    expect(wrapper.find('.see-sidebar__dot').exists()).toBe(true)
  })
})
