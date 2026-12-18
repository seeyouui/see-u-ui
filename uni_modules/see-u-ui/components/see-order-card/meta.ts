import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeOrderCard',
  tag: 'see-order-card',
  title: '订单卡片',
  titleEn: 'OrderCard',
  category: '业务组件',
  description:
    '订单列表卡片：店铺名、订单状态、订单号、商品行（图片/标题/规格/单价/数量）、件数与合计金额，底部操作区默认按状态给出按钮并支持插槽自定义。',
  docUrl: '/components/order-card/',
  related: ['SeeLogistics', 'SeeInvoice', 'SeePayButton', 'SeeProductCard'],
  examples: [
    {
      title: '待付款',
      code: '<see-order-card shop-name="See 官方旗舰店" status="pending" order-no="20261218001" :items="items" @onAction="onAction" />'
    },
    {
      title: '已完成',
      code: '<see-order-card shop-name="See 官方旗舰店" status="completed" :items="items" total-price="199.00" />'
    }
  ]
}

export default meta
