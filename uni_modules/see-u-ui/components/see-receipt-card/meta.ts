import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-receipt-card', {
  title: '小票卡片',
  category: '业务组件',
  description:
    '小票卡片：展示商户名称、小票编号、交易时间、明细列表与合计金额，支持待开票/已开票/已作废状态与操作按钮，常用于消费小票、电子凭证与开票记录。',
  examples: [
    [
      '基础用法',
      '<see-receipt-card merchant="See 咖啡" receipt-no="R20261225001" time-text="2026-12-25 12:30" :amount="36.5" :items="items" @onAction="onAction" />'
    ],
    ['待开票', '<see-receipt-card merchant="See 咖啡" receipt-no="R20261225002" :amount="18" status="pending" @onAction="onAction" />']
  ],
  related: ['SeeOrderCard', 'SeeInvoice', 'SeePrice', 'SeeDescriptions']
})
