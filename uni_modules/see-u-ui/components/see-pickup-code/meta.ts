import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-pickup-code', {
  title: '取货码',
  category: '业务组件',
  description: '到店自提取货码卡片：分组展示取货码并支持复制，显示状态（待取货/已取货/已失效）、自提点名称、地址、有效期与提示文案。',
  examples: [
    [
      '待取货',
      '<see-pickup-code code="83651209" store-name="See 自提点（人民广场店）" address="上海市黄浦区人民大道 1 号" expire-text="请在 12-26 20:00 前取货" />'
    ],
    ['已取货', '<see-pickup-code code="83651209" status="used" />']
  ],
  related: ['SeeDelivery', 'SeeOrderCard', 'SeeQrcode', 'SeeCopy']
})
