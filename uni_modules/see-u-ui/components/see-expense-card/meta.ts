import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeExpenseCard',
  tag: 'see-expense-card',
  title: '报销卡片',
  titleEn: 'ExpenseCard',
  category: '业务组件',
  description:
    '报销卡片：展示报销标题、报销单号（可复制）、申请人、费用类别、费用日期、报销金额（货币符号与格式化金额）、明细条数与备注，支持草稿/审批中/已通过/已驳回/已打款状态；草稿时显示编辑与提交按钮，已驳回时显示查看详情与编辑按钮，其他状态显示查看详情按钮，常用于企业 OA 报销、费用申请与财务审核列表。',
  docUrl: '/components/expense-card/',
  related: ['SeeApprovalCard', 'SeeBillCard', 'SeeContractCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-expense-card title="上海出差报销" expense-no="BX202612250001" applicant="张三" category="差旅费" date="2026-12-25" :amount="3280.5" :item-count="4" note="往返高铁与两晚住宿" status="draft" @onSubmit="onSubmit" @onEdit="onEdit" />'
    },
    {
      title: '已打款',
      code: '<see-expense-card title="办公用品采购" expense-no="BX202612250002" applicant="李四" :amount="560" status="paid" @onDetail="onDetail" />'
    }
  ]
}

export default meta
