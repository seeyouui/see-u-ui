import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeProductCard',
  tag: 'see-product-card',
  title: '商品卡片',
  titleEn: 'ProductCard',
  category: '业务组件',
  description: '商品信息卡片：缩略图、标题、描述、标签、价格/原价与数量，适合订单与商品列表。',
  docUrl: '/components/product-card/',
  examples: [
    {
      title: '基本使用',
      code: '<see-product-card title="SeeYouUI 周边 T 恤" desc="纯棉 / 多色可选" thumb="https://www.seeuui.cn/logo.png" :price="89" :origin-price="129" :num="1" :tags="[\'包邮\', \'热销\']" />'
    }
  ]
}

export default meta
