import { describe, it, expect } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeAddressList from '../../uni_modules/see-u-ui/components/see-address-list/see-address-list.vue'
import type { AddressListItem } from '../../uni_modules/see-u-ui/components/see-address-list/type'

const sample: AddressListItem[] = [
  { id: 1, name: '张三', tel: '13000000000', address: '浙江省杭州市西湖区文三路 1 号', isDefault: true },
  { id: 2, name: '李四', tel: '13100000000', address: '浙江省杭州市余杭区文一西路 2 号' }
]

const disabled: AddressListItem[] = [{ id: 3, name: '王五', tel: '13200000000', address: '北京市朝阳区望京 SOHO', isDisabled: true }]

describe('SeeAddressList', () => {
  it('renders list, default tag and a11y list role', () => {
    const wrapper = mount(SeeAddressList, {
      props: { modelValue: 1, list: sample }
    })
    expect(wrapper.find('.see-address-list').attributes('role')).toBe('list')
    expect(wrapper.text()).toContain('张三')
    expect(wrapper.text()).toContain('默认')
    expect(wrapper.findAll('.see-address-list__item').length).toBe(2)
  })

  it('emits update:modelValue and onSelect when switching', async () => {
    const wrapper = mount(SeeAddressList, {
      props: { modelValue: 1, list: sample }
    })
    await wrapper.findAll('.see-address-list__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2])
    expect(wrapper.emitted('onSelect')?.[0]?.[0]).toMatchObject({ id: 2 })
  })

  it('emits onEdit and onAdd', async () => {
    const wrapper = mount(SeeAddressList, {
      props: { modelValue: 1, list: sample }
    })
    await wrapper.find('.see-address-list__edit').trigger('tap')
    expect(wrapper.emitted('onEdit')?.[0]?.[0]).toMatchObject({ id: 1 })
    await wrapper.find('.see-address-list__add').trigger('tap')
    expect(wrapper.emitted('onAdd')).toBeTruthy()
  })

  it('shows disabled group and does not select disabled items', async () => {
    const wrapper = mount(SeeAddressList, {
      props: { modelValue: 1, list: sample, disabledList: disabled }
    })
    expect(wrapper.text()).toContain('超出配送范围')
    expect(wrapper.text()).toContain('王五')
    const before = wrapper.emitted('update:modelValue')?.length || 0
    await wrapper.findAll('.see-address-list__item--disabled')[0].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.length || 0).toBe(before)
    expect(wrapper.emitted('onClickItem')).toBeTruthy()
  })

  it('shows empty slot content when no addresses', () => {
    const wrapper = mount(SeeAddressList, {
      props: { list: [] },
      slots: { empty: '<text class="custom-empty">空空如也</text>' }
    })
    expect(wrapper.find('.custom-empty').exists()).toBe(true)
  })
})

describe('SeeAddressList regressions', () => {
  const three: AddressListItem[] = [
    { id: 1, name: '张三', tel: '13000000000', address: 'A' },
    { id: 2, name: '李四', tel: '13100000000', address: 'B', isDisabled: true },
    { id: 3, name: '赵六', tel: '13300000000', address: 'C' }
  ]
  const pressKey = async (el: Element, key: string, extra: Record<string, unknown> = {}) => {
    const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })
    el.dispatchEvent(ev)
    await nextTick()
    await nextTick()
    return ev
  }

  it('gives items a roving tabindex and removes disabled items from the tab order', () => {
    const w = mount(SeeAddressList, { props: { modelValue: 3, list: three, disabledList: disabled } })
    const items = w.findAll('.see-address-list__item')
    expect(items.slice(0, 3).map((c) => c.attributes('tabindex'))).toEqual(['-1', '-1', '0'])
    expect(items[1].attributes('aria-disabled')).toBe('true')
    expect(items[3].attributes('tabindex')).toBe('-1')
    const first = mount(SeeAddressList, { props: { modelValue: '', list: three } })
    expect(first.findAll('.see-address-list__item').map((c) => c.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
  })

  it('makes edit and add buttons focusable', () => {
    const w = mount(SeeAddressList, { props: { list: sample, disabledList: disabled } })
    for (const edit of w.findAll('.see-address-list__edit')) expect(edit.attributes('tabindex')).toBe('0')
    expect(w.find('.see-address-list__add').attributes('tabindex')).toBe('0')
    expect(w.find('.see-address-list__add').attributes('role')).toBe('button')
  })

  it('selects an item with Enter or Space and prevents the Space default', async () => {
    const w = mount(SeeAddressList, { props: { modelValue: 1, list: sample } })
    const second = w.findAll('.see-address-list__item')[1].element
    await pressKey(second, 'Enter')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([2])
    const ev = await pressKey(second, ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(w.emitted('onClickItem')).toHaveLength(2)
  })

  it('ignores repeated activation keys on items and buttons', async () => {
    const w = mount(SeeAddressList, { props: { modelValue: 1, list: sample } })
    await pressKey(w.findAll('.see-address-list__item')[1].element, 'Enter', { repeat: true })
    await pressKey(w.find('.see-address-list__add').element, ' ', { repeat: true })
    await pressKey(w.find('.see-address-list__edit').element, 'Enter', { repeat: true })
    expect(w.emitted('onClickItem')).toBeUndefined()
    expect(w.emitted('onAdd')).toBeUndefined()
    expect(w.emitted('onEdit')).toBeUndefined()
    await pressKey(w.find('.see-address-list__add').element, ' ')
    await pressKey(w.find('.see-address-list__edit').element, 'Enter')
    expect(w.emitted('onAdd')).toHaveLength(1)
    expect(w.emitted('onEdit')).toHaveLength(1)
  })

  it('edits and adds with Enter or Space without selecting the row', async () => {
    const w = mount(SeeAddressList, { props: { modelValue: 2, list: sample } })
    await pressKey(w.findAll('.see-address-list__edit')[0].element, 'Enter')
    expect(w.emitted('onEdit')?.[0]?.[0]).toMatchObject({ id: 1 })
    const ev = await pressKey(w.find('.see-address-list__add').element, ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(w.emitted('onAdd')).toHaveLength(1)
    expect(w.emitted('onClickItem')).toBeUndefined()
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('moves focus with arrow keys, Home and End, skipping disabled items', async () => {
    const w = mount(SeeAddressList, { props: { modelValue: 1, list: three }, attachTo: document.body })
    const items = w.findAll('.see-address-list__item')
    ;(items[0].element as HTMLElement).focus()
    await pressKey(items[0].element, 'ArrowDown')
    expect(document.activeElement).toBe(items[2].element)
    await pressKey(items[2].element, 'ArrowDown')
    expect(document.activeElement).toBe(items[0].element)
    await pressKey(items[0].element, 'End')
    expect(document.activeElement).toBe(items[2].element)
    await pressKey(items[2].element, 'Home')
    expect(document.activeElement).toBe(items[0].element)
    expect(w.emitted('update:modelValue')).toBeUndefined()
    w.unmount()
  })

  it('does not select a disabled item from the disabled group with the keyboard', async () => {
    const w = mount(SeeAddressList, { props: { modelValue: 1, list: sample, disabledList: disabled } })
    const d = w.findAll('.see-address-list__item')[2]
    await pressKey(d.element, 'Enter')
    expect(w.emitted('onClickItem')).toHaveLength(1)
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('onSelect')).toBeUndefined()
  })

  it('renders safely when list or disabledList is not an array or contains null entries', () => {
    for (const list of [null, undefined, {}, 'abc', 3]) {
      const w = mount(SeeAddressList, { props: { list, disabledList: null } as never })
      expect(w.find('.see-address-list__empty').exists(), String(list)).toBe(true)
      expect(w.findAll('.see-address-list__item')).toHaveLength(0)
    }
    const w = mount(SeeAddressList, {
      props: { list: [null, sample[0], 'x', sample[1]], disabledList: [null, disabled[0]] } as never
    })
    expect(w.findAll('.see-address-list__item')).toHaveLength(3)
    expect(w.text()).toContain('张三')
    expect(w.text()).toContain('王五')
  })
})
