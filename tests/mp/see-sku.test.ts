/**
 * SeeSku 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、规格选择、关闭按钮与选项的可聚焦性、无效规格数据与数量规范化
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
import SeeSku from '@/uni_modules/see-u-ui/components/see-sku/see-sku.vue'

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

const mountSku = (props: Record<string, unknown> = {}) =>
  mount(SeeSku, {
    props: { show: true, skuTree, skuList, ...props } as never,
    global: { stubs: { 'see-popup': { template: '<div class="stub-popup"><slot /></div>', props: ['show'] } } }
  })

describe('SeeSku (MP-WEIXIN)', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('渲染规格并在选择完整规格后匹配 SKU', async () => {
    const w = mountSku()
    const values = w.findAll('.see-sku__value')
    expect(values).toHaveLength(4)
    await values[0].trigger('tap')
    await values[2].trigger('tap')
    await nextTick()
    expect(w.emitted('update:modelValue')?.at(-1)?.[0]).toEqual(['c1', 's1'])
    expect(w.text()).toContain('剩余 5 件')
  })

  it('点击关闭按钮发出 update:show false', async () => {
    const w = mountSku()
    await w.find('.see-sku__close').trigger('tap')
    expect(w.emitted('update:show')?.at(-1)).toEqual([false])
  })

  it('关闭按钮可聚焦，售罄组合的规格值移出 Tab 顺序', async () => {
    const w = mountSku({ modelValue: ['c1', null] })
    expect(w.find('.see-sku__close').attributes('tabindex')).toBe('0')
    const values = w.findAll('.see-sku__value')
    expect(values[3].classes()).toContain('see-sku__value--disabled')
    expect(values[3].attributes('tabindex')).toBe('-1')
  })

  it('三维规格仅开放其余两项匹配且有货的选项，补货和清空时同步更新', async () => {
    const rows = reactive([
      { id: 1, price: 10, stock: 2, specs: ['c1', 's1', 0] },
      { id: 2, price: 12, stock: 0, specs: ['c1', 's2', 0] },
      { id: 3, price: 11, stock: 3, specs: ['c2', 's2', 1] }
    ])
    const w = mountSku({
      skuTree: [
        ...skuTree,
        {
          name: '版型',
          values: [
            { id: '0', name: '常规' },
            { id: 1, name: '宽松' }
          ]
        }
      ],
      skuList: rows,
      modelValue: ['c1', 's1', '0']
    })
    const values = w.findAll('.see-sku__value')
    const enabled = () => values.map((el) => el.attributes('tabindex') === '0')
    expect(enabled()).toEqual([true, false, true, false, true, false])
    rows[1].stock = 1
    await nextTick()
    expect(enabled()).toEqual([true, false, true, true, true, false])
    await values[3].trigger('tap')
    expect(w.emitted('onSelect')?.at(-1)?.[0]).toMatchObject({ selected: ['c1', 's2', '0'], sku: { id: 2 } })
    await w.setProps({ modelValue: [] })
    expect(enabled()).toEqual([true, true, true, true, true, true])
    w.unmount()
  })

  it('skuTree、skuList、goods 无效或含 null 项时不报错', () => {
    const cases: Record<string, unknown>[] = [
      { skuTree: null },
      { skuTree: [null, ...skuTree] },
      { skuTree: [{ name: '颜色', values: null }] },
      { skuList: null },
      { skuList: [null, ...skuList] },
      { skuList: [{ id: 9, price: 1, stock: 1, specs: null }, ...skuList] },
      { goods: null }
    ]
    for (const props of cases) {
      expect(() => mountSku(props).unmount(), JSON.stringify(props)).not.toThrow()
    }
  })

  it('数量超过库存时限制为库存，小数向下取整，无效起售数量回退为 1', async () => {
    const over = mountSku({ modelValue: ['c1', 's1'], num: 99 })
    await over.find('.see-sku__action--buy').trigger('tap')
    expect((over.emitted('onBuy')?.[0]?.[0] as { num: number }).num).toBe(5)
    const frac = mountSku({ modelValue: ['c1', 's1'], num: 2.5 })
    await frac.find('.see-sku__action--buy').trigger('tap')
    expect((frac.emitted('onBuy')?.[0]?.[0] as { num: number }).num).toBe(2)
    const start = mountSku({ modelValue: ['c1', 's1'], startSaleNum: NaN })
    expect(start.findComponent({ name: 'SeeNumberBox' }).props('min')).toBe(1)
  })
})
