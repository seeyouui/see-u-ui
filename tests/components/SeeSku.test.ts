import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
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

  it('disables sold-out combinations', async () => {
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
