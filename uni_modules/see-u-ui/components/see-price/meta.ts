import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-price', {
  title: '价格',
  category: '业务组件',
  description: '电商价格展示：货币符号、千分位、小数位、划线原价，支持尺寸与拆分样式，适合商品卡、提交栏与订单金额。',
  examples: [
    ['基本使用', '<see-price :price="12800" />'],
    ['划线原价', '<see-price :price="99.9" :origin-price="199" />'],
    ['美元 + 大号', '<see-price :price="12.5" currency="$" size="large" />']
  ]
})
