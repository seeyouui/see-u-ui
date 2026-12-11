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
