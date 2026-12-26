import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
import SeeTreeSelect from '../../uni_modules/see-u-ui/components/see-tree-select/see-tree-select.vue'

const items = [
  {
    title: '浙江',
    children: [
      { id: 1, title: '杭州' },
      { id: 2, title: '温州' },
      { id: 3, title: '宁波', isDisabled: true }
    ]
  },
  {
    title: '江苏',
    children: [
      { id: 5, title: '南京' },
      { id: 6, title: '无锡' }
    ]
  }
]

describe('SeeTreeSelect', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('renders sidebar and children', async () => {
    const wrapper = mount(SeeTreeSelect, {
      props: { items, modelValue: 1, mainActiveIndex: 0 }
    })
    await nextTick()
    expect(wrapper.find('.see-tree-select').exists()).toBe(true)
    expect(wrapper.find('.see-tree-select').attributes('role')).toBe('navigation')
    const opts = wrapper.findAll('.see-tree-select__item')
    expect(opts.length).toBe(3)
    expect(opts[0].attributes('aria-selected')).toBe('true')
    expect(opts[2].attributes('aria-disabled')).toBe('true')
  })

  it('emits update:modelValue on single select', async () => {
    const wrapper = mount(SeeTreeSelect, {
      props: { items, modelValue: 1, mainActiveIndex: 0 }
    })
    await nextTick()
    await wrapper.findAll('.see-tree-select__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2])
    expect(wrapper.emitted('onChange')?.[0]).toEqual([2])
  })

  it('supports multiple select with max', async () => {
    const wrapper = mount(SeeTreeSelect, {
      props: {
        items,
        modelValue: [1],
        isMultiple: true,
        max: 2,
        mainActiveIndex: 0
      }
    })
    await nextTick()
    await wrapper.findAll('.see-tree-select__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[1, 2]])

    await wrapper.setProps({ modelValue: [1, 2] })
    await nextTick()
    // third enabled? only 杭州/温州 enabled among first two; 宁波 disabled
    // clicking 宁波 should not change
    await wrapper.findAll('.see-tree-select__item')[2].trigger('tap')
    const emits = wrapper.emitted('update:modelValue') || []
    expect(emits[emits.length - 1]).toEqual([[1, 2]])
  })

  it('shows empty state when no children', async () => {
    const wrapper = mount(SeeTreeSelect, {
      props: {
        items: [{ title: '空', children: [] }],
        mainActiveIndex: 0
      }
    })
    await nextTick()
    expect(wrapper.find('.see-tree-select__empty').exists()).toBe(true)
  })
})

describe('SeeTreeSelect keyboard, a11y and edge cases', () => {
  const data = [
    {
      title: 'ZJ',
      children: [
        { id: 1, title: 'HZ' },
        { id: 2, title: 'WZ', isDisabled: true },
        { id: 3, title: 'NB' },
        { id: 4, title: 'SX' }
      ]
    },
    { title: 'JS', children: [{ id: 5, title: 'NJ' }] }
  ]
  const itemsOf = (w: ReturnType<typeof mount>) => w.findAll('.see-tree-select__item')

  it('exposes listbox semantics on the right panel and aria-multiselectable', () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: 1 } })
    expect(w.find('.see-tree-select__content').attributes('role')).toBe('listbox')
    expect(w.find('.see-tree-select__content').attributes('aria-multiselectable')).toBe('false')
    const m = mount(SeeTreeSelect, { props: { items: data, modelValue: [1], isMultiple: true } })
    expect(m.find('.see-tree-select__content').attributes('aria-multiselectable')).toBe('true')
  })

  it('uses a roving tabindex and removes disabled options from the tab order', () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: 3 } })
    expect(itemsOf(w).map((i) => i.attributes('tabindex'))).toEqual(['-1', '-1', '0', '-1'])
    const none = mount(SeeTreeSelect, { props: { items: data } })
    expect(itemsOf(none).map((i) => i.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
    const dis = mount(SeeTreeSelect, { props: { items: data, modelValue: 2 } })
    expect(itemsOf(dis).map((i) => i.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
  })

  it('selects an option with Enter or Space and ignores repeated keydown', async () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: 1 } })
    await itemsOf(w)[2].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')?.[0]).toEqual([3])
    await itemsOf(w)[3].trigger('keydown', { key: ' ', repeat: true })
    expect(w.emitted('update:modelValue')).toHaveLength(1)
    await itemsOf(w)[3].trigger('keydown', { key: ' ' })
    expect(w.emitted('update:modelValue')?.[1]).toEqual([4])
  })

  it('moves focus with Arrow keys, Home and End without changing the selection', async () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: 1 }, attachTo: document.body })
    const items = itemsOf(w)
    ;(items[0].element as HTMLElement).focus()
    await items[0].trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(document.activeElement).toBe(items[2].element)
    await items[2].trigger('keydown', { key: 'End' })
    await nextTick()
    expect(document.activeElement).toBe(items[3].element)
    await items[3].trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(document.activeElement).toBe(items[0].element)
    await items[0].trigger('keydown', { key: 'ArrowUp' })
    await nextTick()
    expect(document.activeElement).toBe(items[3].element)
    await items[3].trigger('keydown', { key: 'Home' })
    await nextTick()
    expect(document.activeElement).toBe(items[0].element)
    expect(w.emitted('update:modelValue')).toBeUndefined()
    w.unmount()
  })

  it('ignores keyboard activation of disabled options', async () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: 1 } })
    await itemsOf(w)[1].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders no navigation and no options when items is not an array', () => {
    for (const bad of [null, 'abc', { a: 1 }]) {
      const w = mount(SeeTreeSelect, { props: { items: bad as any } })
      expect(w.findAll('.see-sidebar__item')).toHaveLength(0)
      expect(itemsOf(w)).toHaveLength(0)
    }
  })

  it('keeps rendering when a navigation entry is null and preserves indexes', () => {
    const w = mount(SeeTreeSelect, { props: { items: [null, data[1]] as any, mainActiveIndex: 1 } })
    expect(w.findAll('.see-sidebar__item').length).toBeGreaterThanOrEqual(1)
    expect(itemsOf(w)).toHaveLength(1)
    expect(itemsOf(w)[0].text()).toContain('NJ')
  })

  it('treats non-array children as empty and hides null option entries', () => {
    const w = mount(SeeTreeSelect, { props: { items: [{ title: 'x', children: 'abc' }] as any } })
    expect(itemsOf(w)).toHaveLength(0)
    expect(w.find('.see-tree-select__empty').exists()).toBe(true)
    const n = mount(SeeTreeSelect, {
      props: { items: [{ title: 'x', children: [null, { id: 7, title: 'ok' }] }] as any }
    })
    expect(itemsOf(n)).toHaveLength(1)
    expect(itemsOf(n)[0].text()).toContain('ok')
  })

  it('preserves the original navigation and option indexes for sparse arrays', async () => {
    const children = new Array(3)
    children[2] = { id: 'z', title: 'Last' }
    const items = new Array(2)
    items[1] = { title: 'Group', children }
    const w = mount(SeeTreeSelect, { props: { items, mainActiveIndex: 1 } })
    const [row] = itemsOf(w)
    expect(itemsOf(w)).toHaveLength(1)
    expect(row.attributes('data-index')).toBe('2')
    expect(row.attributes('tabindex')).toBe('0')
    await row.trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')).toEqual([['z']])
  })

  it('falls back to the first navigation when mainActiveIndex is NaN and floors a fractional index', () => {
    const nan = mount(SeeTreeSelect, { props: { items: data, mainActiveIndex: NaN } })
    expect(itemsOf(nan)).toHaveLength(4)
    const frac = mount(SeeTreeSelect, { props: { items: data, mainActiveIndex: 1.5 } })
    expect(itemsOf(frac)).toHaveLength(1)
    expect(itemsOf(frac)[0].text()).toContain('NJ')
  })

  it('matches numeric and numeric-string ids', async () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: '1' } })
    expect(itemsOf(w)[0].attributes('aria-selected')).toBe('true')
    const m = mount(SeeTreeSelect, { props: { items: data, modelValue: ['1'], isMultiple: true } })
    await itemsOf(m)[0].trigger('tap')
    expect(m.emitted('update:modelValue')?.[0]).toEqual([[]])
  })

  it('reads a multi-selection once per render even when no visible option is active', async () => {
    let reads = 0
    const selected = reactive(Array.from({ length: 30 }, (_, i) => 100 + i))
    Object.defineProperty(selected, 0, {
      get() {
        reads++
        return 100
      }
    })
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: selected, isMultiple: true } })
    reads = 0
    selected.push(500)
    await nextTick()
    expect(itemsOf(w).every((node) => node.attributes('aria-selected') === 'false')).toBe(true)
    expect(reads).toBe(1)
  })

  it('preserves string equivalence, sparse holes, disabled rows and duplicate removal for keyboard selection', async () => {
    const children = [0, '0', NaN, 'NaN', 'undefined', '01'].map((id, index) => ({ id, title: String(id), isDisabled: index === 0 }))
    const selected = Array<string | number>(1)
    selected.push(-0, '0', NaN, 'NaN', 1)
    const w = mount(SeeTreeSelect, { props: { items: [{ title: 'IDs', children }], isMultiple: true, modelValue: selected } })
    const rows = itemsOf(w)
    expect(rows.map((row) => row.attributes('aria-selected'))).toEqual(['true', 'true', 'true', 'true', 'false', 'false'])
    expect(rows.map((row) => row.attributes('tabindex'))).toEqual(['-1', '0', '-1', '-1', '-1', '-1'])
    await rows[0].trigger('tap')
    await rows[1].trigger('keydown', { key: 'Enter' })
    await rows[2].trigger('keydown', { key: ' ' })
    expect(w.emitted('update:modelValue')).toEqual([[[NaN, 'NaN', 1]], [[-0, '0', 1]]])
    expect(w.emitted('onChange')).toEqual(w.emitted('update:modelValue'))
  })

  it('reads live ids on tap and refreshes display after in-place edits, including raw writes', async () => {
    const raw = [2, 3]
    const selected = reactive(raw)
    const w = mount(SeeTreeSelect, { props: { items: data, isMultiple: true, modelValue: selected } })
    selected[1] = 4
    await nextTick()
    expect(w.find('[role="option"][tabindex="0"]').text()).toContain('SX')
    raw[1] = 1
    await itemsOf(w)[0].trigger('tap')
    expect(w.emitted('update:modelValue')).toEqual([[[2]]])
    await w.setProps({ items: [...data] })
    expect(itemsOf(w).map((row) => row.attributes('aria-selected'))).toEqual(['true', 'true', 'false', 'false'])
  })

  it('shows only the first value as selected when single mode receives an array', () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: [3, 1] as any } })
    expect(itemsOf(w).map((i) => i.attributes('aria-selected'))).toEqual(['false', 'false', 'true', 'false'])
  })

  it('does not add beyond max in multiple mode but still emits onClickItem', async () => {
    const w = mount(SeeTreeSelect, { props: { items: data, modelValue: [1, 3], isMultiple: true, max: 2 } })
    await itemsOf(w)[3].trigger('tap')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('onClickItem')?.[0]?.[1]).toEqual([1, 3])
  })
})
