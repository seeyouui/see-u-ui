import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-sku', {
  title: '商品规格',
  category: '业务组件',
  description: '商品 SKU 选择弹层：规格树、库存联动、数量步进、加入购物车/立即购买。',
  examples: [
    ['基本使用', '<see-sku v-model:show="show" :goods="goods" :sku-tree="skuTree" :sku-list="skuList" @on-buy="onBuy" />'],
    ['限购并同步数量', '<see-sku v-model:show="show" v-model:num="quantity" :goods="goods" :sku-tree="skuTree" :sku-list="skuList" :quota="3" />']
  ]
})
