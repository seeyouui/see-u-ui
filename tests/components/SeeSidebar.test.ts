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

describe('SeeSidebar keyboard and edge cases', () => {
  const nav = [{ title: 'A' }, { title: 'B', isDisabled: true }, { title: 'C' }, { title: 'D' }]
  const itemsOf = (w: ReturnType<typeof mount>) => w.findAll('.see-sidebar__item')

  it('uses a roving tabindex and removes disabled items from the tab order', () => {
    const w = mount(SeeSidebar, { props: { modelValue: 2, items: nav } })
    expect(itemsOf(w).map((i) => i.attributes('tabindex'))).toEqual(['-1', '-1', '0', '-1'])
    const d = mount(SeeSidebar, { props: { modelValue: 1, items: nav } })
    expect(itemsOf(d).map((i) => i.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
    const m = mount(SeeSidebar, { props: { modelValue: 99, items: nav } })
    expect(itemsOf(m).map((i) => i.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
  })

  it('moves the selection to the first enabled item when the selected item is removed', async () => {
    const w = mount(SeeSidebar, { props: { modelValue: 3, items: nav } })
    await w.setProps({ items: nav.slice(0, 3) })
    expect(itemsOf(w).map((i) => i.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
    expect(itemsOf(w).map((i) => i.attributes('aria-selected'))).toEqual(['false', 'false', 'false'])
  })

  it('selects the next or previous enabled item with ArrowDown / ArrowUp and wraps around', async () => {
    const w = mount(SeeSidebar, { props: { modelValue: 0, items: nav } })
    await itemsOf(w)[0].trigger('keydown', { key: 'ArrowDown' })
    expect(w.emitted('update:modelValue')?.[0]).toEqual([2])
    await w.setProps({ modelValue: 3 })
    await itemsOf(w)[3].trigger('keydown', { key: 'ArrowDown' })
    expect(w.emitted('update:modelValue')?.[1]).toEqual([0])
    await w.setProps({ modelValue: 0 })
    await itemsOf(w)[0].trigger('keydown', { key: 'ArrowUp' })
    expect(w.emitted('update:modelValue')?.[2]).toEqual([3])
  })

  it('moves to the first or last enabled item with Home / End', async () => {
    const w = mount(SeeSidebar, { props: { modelValue: 2, items: nav } })
    await itemsOf(w)[2].trigger('keydown', { key: 'End' })
    expect(w.emitted('update:modelValue')?.[0]).toEqual([3])
    await w.setProps({ modelValue: 3 })
    await itemsOf(w)[3].trigger('keydown', { key: 'Home' })
    expect(w.emitted('update:modelValue')?.[1]).toEqual([0])
  })

  it('activates an item with Enter or Space and ignores repeated keydown', async () => {
    const w = mount(SeeSidebar, { props: { modelValue: 0, items: nav } })
    await itemsOf(w)[2].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')?.[0]).toEqual([2])
    await itemsOf(w)[3].trigger('keydown', { key: ' ', repeat: true })
    expect(w.emitted('update:modelValue')).toHaveLength(1)
    await itemsOf(w)[3].trigger('keydown', { key: ' ' })
    expect(w.emitted('update:modelValue')?.[1]).toEqual([3])
    await itemsOf(w)[1].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')).toHaveLength(2)
  })

  it('prefers a matching name over an index when both could match', async () => {
    const named = [
      { title: 'a', name: 1 },
      { title: 'b', name: 0 },
      { title: 'c', name: 5 }
    ]
    const w = mount(SeeSidebar, { props: { modelValue: 0, items: named } })
    expect(itemsOf(w).map((i) => i.attributes('aria-selected'))).toEqual(['false', 'true', 'false'])
    await itemsOf(w)[0].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([1])
  })

  it('falls back to the index when no name matches', () => {
    const named = [
      { title: 'a', name: 'hot' },
      { title: 'b', name: 'new' }
    ]
    const w = mount(SeeSidebar, { props: { modelValue: 1, items: named } })
    expect(itemsOf(w).map((i) => i.attributes('aria-selected'))).toEqual(['false', 'true'])
  })

  it('renders an empty list when items is not an array and skips null entries', async () => {
    for (const bad of [null, 'abc', 3]) {
      const w = mount(SeeSidebar, { props: { items: bad as any } })
      expect(itemsOf(w)).toHaveLength(0)
    }
    const w = mount(SeeSidebar, { props: { items: [{ title: 'a' }, null, { title: 'c' }] as any } })
    expect(itemsOf(w)).toHaveLength(2)
    await itemsOf(w)[1].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([2])
  })
})
