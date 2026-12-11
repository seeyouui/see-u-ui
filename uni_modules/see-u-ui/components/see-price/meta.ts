import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeePrice',
  tag: 'see-price',
  title: '价格',
  titleEn: 'Price',
  category: '业务组件',
  description: '电商价格展示：货币符号、千分位、小数位、划线原价，支持尺寸与拆分样式，适合商品卡、提交栏与订单金额。',
  docUrl: '/components/price/',
  examples: [
    {
      title: '基本使用',
      code: '<see-price :price="12800" />'
    },
    {
      title: '划线原价',
      code: '<see-price :price="99.9" :origin-price="199" />'
    },
    {
      title: '美元 + 大号',
      code: '<see-price :price="12.5" currency="$" size="large" />'
    }
  ]
}

export default meta
