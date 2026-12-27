import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-order-card', {
  title: '订单卡片',
  category: '业务组件',
  description:
    '订单列表卡片：店铺名、订单状态、订单号、商品行（图片/标题/规格/单价/数量）、件数与合计金额，底部操作区默认按状态给出按钮并支持插槽自定义。',
  examples: [
    ['待付款', '<see-order-card shop-name="See 官方旗舰店" status="pending" order-no="20261218001" :items="items" @onAction="onAction" />'],
    ['已完成', '<see-order-card shop-name="See 官方旗舰店" status="completed" :items="items" total-price="199.00" />']
  ],
  related: ['SeeLogistics', 'SeeInvoice', 'SeePayButton', 'SeeProductCard']
})
