import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
import SeeSku from '../../uni_modules/see-u-ui/components/see-sku/see-sku.vue'

const skuTree = [
  {
    name: '颜色',
    key: 'color',
    values: [
      { id: 'c1', name: '白' },
      { id: 'c2', name: '黑' }
    ]
  },
  {
    name: '尺码',
    key: 'size',
    values: [
      { id: 's1', name: 'S' },
      { id: 's2', name: 'M' }
    ]
  }
]

const skuList = [
  { id: 1, price: 10, stock: 5, specs: { color: 'c1', size: 's1' } },
  { id: 2, price: 12, stock: 0, specs: { color: 'c1', size: 's2' } },
  { id: 3, price: 11, stock: 2, specs: { color: 'c2', size: 's1' } },
  { id: 4, price: 13, stock: 4, specs: { color: 'c2', size: 's2' } }
]

describe('SeeSku', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('renders dialog content when shown', async () => {
    mount(SeeSku, {
      props: {
        show: true,
        goods: { title: 'Tee', picture: 'https://example.com/a.png', price: 9 },
        skuTree,
        skuList
      },
      attachTo: document.body,
      global: {
        stubs: {
          'see-popup': { template: '<div class="stub-popup"><slot /></div>', props: ['show'] },
          'see-number-box': true
        }
      }
    })
    await nextTick()
    expect(document.body.textContent || '').toContain('颜色')
    expect(document.body.textContent || '').toContain('尺码')
    expect(document.body.textContent || '').toContain('加入购物车')
  })

  it('selects values, matches sku, emits onBuy', async () => {
    const onBuy = vi.fn()
    const wrapper = mount(SeeSku, {
      props: {
        show: true,
        goods: { title: 'Tee', price: 9 },
        skuTree,
        skuList,
        onOnBuy: onBuy
      },
      attachTo: document.body,
      global: {
        stubs: {
          'see-popup': { template: '<div class="stub-popup"><slot /></div>', props: ['show'] },
          'see-number-box': true
        }
      }
    })
    await nextTick()

    const values = wrapper.findAll('.see-sku__value')
    // color c1, size s1
    await values[0].trigger('tap')
    await values[2].trigger('tap')
    await nextTick()

    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toEqual(['c1', 's1'])
    expect(wrapper.text()).toContain('10')
    expect(wrapper.text()).toContain('剩余 5 件')

    await wrapper.find('.see-sku__action--buy').trigger('tap')
    expect(wrapper.emitted('onBuy')?.[0]?.[0]).toMatchObject({
      isComplete: true,
      num: 1,
      sku: { id: 1, price: 10, stock: 5 }
    })
  })

  it('keeps sold-out combinations visible and disabled with either isHideSoldout value', async () => {
    const wrapper = mount(SeeSku, {
      props: { show: true, skuTree, skuList },
      attachTo: document.body,
      global: {
        stubs: {
          'see-popup': { template: '<div class="stub-popup"><slot /></div>', props: ['show'] },
          'see-number-box': true
        }
      }
    })
    await nextTick()
    const values = wrapper.findAll('.see-sku__value')
    await values[0].trigger('tap') // c1
    await nextTick()
    // s2 for c1 is stock 0 → disabled
    expect(values[3].classes()).toContain('see-sku__value--disabled')
    await wrapper.setProps({ isHideSoldout: true })
    const updated = wrapper.findAll('.see-sku__value')
    expect(updated).toHaveLength(4)
    expect(updated[3].attributes('aria-disabled')).toBe('true')
    wrapper.unmount()
  })
})

// ==================== 回归：键盘支持与无效数据 ====================
import { nextTick as b24NextTick } from 'vue'

const pressSkuKey = async (el: Element, key: string, extra: Record<string, unknown> = {}) => {
  const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })
  el.dispatchEvent(ev)
  await b24NextTick()
  await b24NextTick()
  return ev
}

describe('SeeSku regressions', () => {
  const mountSku = (props: Record<string, unknown> = {}) =>
    mount(SeeSku, {
      props: { show: true, skuTree, skuList, ...props } as never,
      attachTo: document.body,
      global: { stubs: { 'see-popup': { template: '<div class="stub-popup"><slot /></div>', props: ['show'] } } }
    })

  it('does not scan the SKU list again when changing only the quantity', async () => {
    let reads = 0
    const rows = skuList.map(({ specs, ...item }) => ({
      ...item,
      specs: {
        get color() {
          reads++
          return specs.color
        },
        size: specs.size
      }
    }))
    // 挂载后再传入数据，排除 Vue Test Utils 初始化时对所有 props 的遍历。
    const wrapper = mountSku({ skuList: [], modelValue: ['c1', 's1'] })
    await wrapper.setProps({ skuList: rows })
    expect(reads).toBeGreaterThan(0)
    expect(reads).toBeLessThanOrEqual(rows.length)
    reads = 0
    await wrapper.find('.see-number-box__plus').trigger('click')
    expect(wrapper.emitted('update:num')).toEqual([[2]])
    await wrapper.setProps({ num: 2 })
    expect(reads).toBe(0)
    await wrapper.findAll('.see-sku__value')[1].trigger('tap')
    expect(reads).toBeLessThanOrEqual(rows.length)
    wrapper.unmount()
  })

  it('refreshes availability after stock, specs, options and selection change in place', async () => {
    const rows = reactive(skuList.map((row) => ({ ...row, specs: { ...row.specs } })))
    const tree = reactive(skuTree.map((item) => ({ ...item, values: [...item.values] })))
    const wrapper = mountSku({ skuTree: tree, skuList: rows, modelValue: ['c1'], isHideSoldout: true })
    const disabled = () => wrapper.findAll('.see-sku__value').map((el) => el.attributes('aria-disabled') === 'true')
    expect(disabled()).toEqual([false, false, false, true])
    rows[1].stock = 2
    await nextTick()
    expect(disabled()).toEqual([false, false, false, false])
    rows[1].specs.size = 's3'
    await nextTick()
    expect(disabled()).toEqual([false, false, false, true])
    tree[1].values.push({ id: 's3', name: 'L' })
    await nextTick()
    expect(disabled()).toEqual([false, false, false, true, false])
    await wrapper.findAll('.see-sku__value')[4].trigger('tap')
    expect(wrapper.emitted('onSelect')?.at(-1)?.[0]).toMatchObject({ selected: ['c1', 's3'], sku: { id: 2 } })
    expect(disabled()).toEqual([false, true, false, true, false])
    await wrapper.setProps({ modelValue: [] })
    expect(disabled()).toEqual([false, false, false, false, false])
    rows.splice(1, 1)
    await nextTick()
    expect(disabled()).toEqual([false, false, false, false, true])
    wrapper.unmount()
  })

  it('compares IDs by dimension, treats blanks as wildcards and preserves the first exact match', async () => {
    const wrapper = mountSku({
      skuTree: [
        {
          name: '颜色',
          values: [
            { id: 0, name: '白' },
            { id: '01', name: '黑' },
            { id: '', name: '不限' }
          ]
        },
        {
          name: '尺码',
          values: [
            { id: '1', name: 'S' },
            { id: 11, name: 'M' },
            { id: 2, name: 'L', isDisabled: true }
          ]
        }
      ],
      skuList: [
        { id: 1, price: 15, stock: 0, specs: ['0', 11] },
        { id: 2, price: 16, stock: 3, specs: { s1: 0, s2: '11' } },
        { id: 3, price: 20, stock: 3, specs: ['01', 1] },
        { id: 4, price: 21, stock: 5, specs: [0, 2] },
        { id: 5, price: 22, stock: 5, specs: [0] }
      ],
      modelValue: ['0', '11']
    })
    const values = wrapper.findAll('.see-sku__value')
    const disabled = () => values.map((el) => el.attributes('aria-disabled') === 'true')
    expect(disabled()).toEqual([false, true, false, true, false, true])
    expect(wrapper.text()).toContain('剩余 0 件')
    await values[5].trigger('tap')
    expect(wrapper.emitted('onSelect')).toBeUndefined()
    await values[0].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toEqual([null, '11'])
    expect(disabled()).toEqual([false, true, false, false, false, true])
    await values[3].trigger('tap')
    expect(disabled()).toEqual([true, false, false, false, false, true])
    await values[1].trigger('tap')
    expect(wrapper.emitted('onSelect')?.at(-1)?.[0]).toMatchObject({ selected: ['01', '1'], sku: { id: 3 } })
    wrapper.unmount()
  })

  it('makes the close button and enabled spec options focusable and removes disabled ones from tab order', async () => {
    const wrapper = mountSku()
    expect(wrapper.find('.see-sku__close').attributes('tabindex')).toBe('0')
    await wrapper.findAll('.see-sku__value')[0].trigger('tap')
    await b24NextTick()
    const values = wrapper.findAll('.see-sku__value')
    expect(values[0].attributes('tabindex')).toBe('0')
    // c1 + s2 is sold out
    expect(values[3].classes()).toContain('see-sku__value--disabled')
    expect(values[3].attributes('tabindex')).toBe('-1')
    expect(wrapper.find('.see-sku__action--buy').attributes('tabindex')).toBe('-1')
    wrapper.unmount()
  })

  it('selects a spec option and closes with Enter or Space on H5, ignoring repeated keys', async () => {
    const wrapper = mountSku()
    const ev = await pressSkuKey(wrapper.findAll('.see-sku__value')[0].element, 'Enter')
    expect(ev.defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toEqual(['c1', null])
    await pressSkuKey(wrapper.findAll('.see-sku__value')[1].element, ' ', { repeat: true })
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    await pressSkuKey(wrapper.find('.see-sku__close').element, ' ')
    expect(wrapper.emitted('update:show')?.at(-1)).toEqual([false])
    wrapper.unmount()
  })

  it('buys with Enter on H5 once the selection is complete', async () => {
    const wrapper = mountSku({ modelValue: ['c1', 's1'] })
    expect(wrapper.find('.see-sku__action--buy').attributes('tabindex')).toBe('0')
    await pressSkuKey(wrapper.find('.see-sku__action--buy').element, 'Enter')
    expect(wrapper.emitted('onBuy')).toHaveLength(1)
    wrapper.unmount()
  })

  it('renders safely when skuTree, skuList or goods are invalid or contain null entries', () => {
    const cases: Record<string, unknown>[] = [
      { skuTree: null },
      { skuTree: [null, ...skuTree] },
      { skuTree: [{ name: '颜色', values: [null, { id: 'c1', name: '白' }] }] },
      { skuList: null },
      { skuList: [null, ...skuList] },
      { skuList: [{ id: 9, price: 1, stock: 1, specs: null }, ...skuList] },
      { goods: null },
      { modelValue: null },
      { modelValue: 'c1' }
    ]
    for (const props of cases) {
      expect(() => mountSku(props).unmount(), JSON.stringify(props)).not.toThrow()
    }
    const partial = mountSku({ skuTree: [{ name: '颜色', values: [null, { id: 'c1', name: '白' }] }] })
    expect(partial.findAll('.see-sku__value')).toHaveLength(1)
    partial.unmount()
  })

  it('normalizes invalid, fractional or out-of-range quantity and startSaleNum', () => {
    const box = (w: ReturnType<typeof mountSku>) => w.findComponent({ name: 'SeeNumberBox' })
    for (const num of [Infinity, -1, 0]) {
      const w = mountSku({ modelValue: ['c1', 's1'], num })
      expect(box(w).props('modelValue'), String(num)).toBe(1)
      w.unmount()
    }
    const frac = mountSku({ modelValue: ['c1', 's1'], num: 2.5 })
    expect(box(frac).props('modelValue')).toBe(2)
    frac.unmount()
    const over = mountSku({ modelValue: ['c1', 's1'], num: 99 })
    expect(box(over).props('modelValue')).toBe(5)
    over.unmount()
    for (const startSaleNum of [NaN, -1, Infinity]) {
      const w = mountSku({ modelValue: ['c1', 's1'], startSaleNum })
      expect(box(w).props('min'), String(startSaleNum)).toBe(1)
      w.unmount()
    }
    const fs = mountSku({ modelValue: ['c1', 's1'], startSaleNum: 2.5 })
    expect(box(fs).props('min')).toBe(2)
    expect(box(fs).props('modelValue')).toBe(2)
    fs.unmount()
  })
})
