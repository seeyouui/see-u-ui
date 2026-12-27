import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-refund', {
  title: '退款进度',
  category: '业务组件',
  description: '退款/售后进度卡片：退款状态与说明、退款金额、退款原因、退款单号（可复制）以及退款进度节点。',
  examples: [
    ['退款处理中', '<see-refund status="processing" :amount="99" reason="不想要了" refund-no="R20261218001" />'],
    ['带进度节点', '<see-refund status="refunded" :amount="49.5" :steps="steps" />']
  ],
  related: ['SeeOrderCard', 'SeeLogistics', 'SeeSteps', 'SeeResult']
})
