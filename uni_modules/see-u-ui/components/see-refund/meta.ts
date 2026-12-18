import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeRefund',
  tag: 'see-refund',
  title: '退款进度',
  titleEn: 'Refund',
  category: '业务组件',
  description: '退款/售后进度卡片：退款状态与说明、退款金额、退款原因、退款单号（可复制）以及退款进度节点。',
  docUrl: '/components/refund/',
  related: ['SeeOrderCard', 'SeeLogistics', 'SeeSteps', 'SeeResult'],
  examples: [
    {
      title: '退款处理中',
      code: '<see-refund status="processing" :amount="99" reason="不想要了" refund-no="R20261218001" />'
    },
    {
      title: '带进度节点',
      code: '<see-refund status="refunded" :amount="49.5" :steps="steps" />'
    }
  ]
}

export default meta
