import type { SeeSkuSelectedDetail, SeeSkuTreeItem, SeeSkuListItem } from '@/uni_modules/see-u-ui'

/** 商品卡片和 SKU 选择器展示同一件商品，每次打开页面使用独立规格数据。 */
export function createDemoSku() {
  const skuTree: SeeSkuTreeItem[] = [
    {
      name: '颜色',
      key: 'color',
      values: [
        { id: 'c1', name: '白色', imgUrl: 'https://www.seeuui.cn/logo.png' },
        { id: 'c2', name: '黑色', imgUrl: 'https://www.seeuui.cn/favicon.ico' }
      ]
    },
    {
      name: '尺码',
      key: 'size',
      values: [
        { id: 's1', name: 'S' },
        { id: 's2', name: 'M' },
        { id: 's3', name: 'L' }
      ]
    }
  ]

  const skuList: SeeSkuListItem[] = [
    { id: 1, price: 89, stock: 12, specs: { color: 'c1', size: 's1' } },
    { id: 2, price: 89, stock: 0, specs: { color: 'c1', size: 's2' } },
    { id: 3, price: 99, stock: 5, specs: { color: 'c1', size: 's3' }, originPrice: 129 },
    { id: 4, price: 89, stock: 8, specs: { color: 'c2', size: 's1' } },
    { id: 5, price: 95, stock: 3, specs: { color: 'c2', size: 's2' } },
    { id: 6, price: 109, stock: 1, specs: { color: 'c2', size: 's3' }, originPrice: 149 }
  ]

  const summarize = (detail: SeeSkuSelectedDetail) => {
    const sku = detail.sku
    return (sku ? 'sku#' + sku.id + ' x' + detail.num : 'incomplete') + ' @' + (sku?.price ?? '-')
  }

  return { skuTree, skuList, summarize }
}
