/** SeeExpenseCard 状态 */
export type ExpenseCardStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'paid'

export interface SeeExpenseCardProps {
  /**
   * 报销标题
   * @default ''
   */
  title?: string
  /**
   * 报销单号（为空时不显示）
   * @default ''
   */
  expenseNo?: string
  /**
   * 申请人（为空时不显示）
   * @default ''
   */
  applicant?: string
  /**
   * 费用类别（为空时不显示）
   * @default ''
   */
  category?: string
  /**
   * 费用日期文案（为空时不显示）
   * @default ''
   */
  date?: string
  /**
   * 报销金额（保留 decimals 位小数并添加千分位；负数按 0 处理，非有限数字按 0 处理）
   * @default 0
   */
  amount?: number | string
  /**
   * 金额小数位数（向下取整并限制在 0-4，非有限数字按 2 处理）
   * @default 2
   */
  decimals?: number | string
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 明细条数（向下取整，负数与非有限数字按 0 处理；为 0 时不显示）
   * @default 0
   */
  itemCount?: number | string
  /**
   * 备注（为空时不显示；最多显示 2 行，超出省略）
   * @default ''
   */
  note?: string
  /**
   * 状态（非法值回退为 draft）
   * @default 'draft'
   */
  status?: ExpenseCardStatus
  /**
   * 自定义提交按钮文案（空则使用内置文案）
   * @default ''
   */
  submitText?: string
  /**
   * 自定义编辑按钮文案（空则使用内置文案）
   * @default ''
   */
  editText?: string
  /**
   * 自定义查看详情按钮文案（空则使用内置文案）
   * @default ''
   */
  detailText?: string
  /**
   * 自定义复制按钮文案（空则使用内置文案）
   * @default ''
   */
  copyText?: string
  /**
   * 是否显示复制报销单号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（草稿为编辑与提交，已驳回为查看详情与编辑，其他状态为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“报销”、报销标题、报销单号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeExpenseCardEmits = {
  onClick: []
  onSubmit: []
  onEdit: [status: ExpenseCardStatus]
  onDetail: [status: ExpenseCardStatus]
  onCopy: [expenseNo: string]
}

export interface SeeExpenseCardExpose {
  /** 当前状态（非法值回退为 draft） */
  status: ExpenseCardStatus
  /** 规范化后的金额 */
  amount: number
  /** 提交（仅 draft 状态且未禁用时触发 onSubmit） */
  submit: () => void
  /** 编辑（仅 draft 或 rejected 状态且未禁用时触发 onEdit） */
  edit: () => void
  /** 复制报销单号 */
  copy: () => void
}
