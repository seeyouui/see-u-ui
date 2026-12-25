import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeBillCard',
  tag: 'see-bill-card',
  title: '账单卡片',
  titleEn: 'BillCard',
  category: '业务组件',
  description:
    '账单卡片：展示账单标题、账单号（可复制）、账期、应缴金额、缴费截止日期与逾期天数，支持待缴费/已缴费/已逾期/已退款状态与操作按钮，常用于水电燃气账单、信用卡账单与缴费记录列表。',
  docUrl: '/components/bill-card/',
  related: ['SeeReceiptCard', 'SeeOrderCard', 'SeeWallet'],
  examples: [
    {
      title: '基础用法',
      code: '<see-bill-card title="12 月电费账单" bill-no="BILL202612250001" period="2026-12-01 至 2026-12-31" :amount="236.5" due-date="2027-01-10" @onAction="onAction" @onCopy="onCopy" />'
    },
    {
      title: '已逾期',
      code: '<see-bill-card title="11 月水费账单" bill-no="BILL202611250002" :amount="58" due-date="2026-12-10" :overdue-days="15" status="overdue" @onAction="onAction" />'
    }
  ]
}

export default meta
