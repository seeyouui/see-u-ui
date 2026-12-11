import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeSku',
  tag: 'see-sku',
  title: '商品规格',
  titleEn: 'Sku',
  category: '业务组件',
  description: '商品 SKU 选择弹层：规格树、库存联动、数量步进、加入购物车/立即购买。',
  docUrl: '/components/sku/',
  examples: [
    {
      title: '基本使用',
      code: '<see-sku v-model:show="show" :goods="goods" :sku-tree="skuTree" :sku-list="skuList" @on-buy="onBuy" />'
    }
  ]
}

export default meta
