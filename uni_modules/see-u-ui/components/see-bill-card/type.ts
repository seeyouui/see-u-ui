/** SeeBillCard 状态 */
export type BillCardStatus = 'unpaid' | 'paid' | 'overdue' | 'refunded'

export interface SeeBillCardProps {
  /**
   * 账单标题
   * @default ''
   */
  title?: string
  /**
   * 账单号（为空时不显示）
   * @default ''
   */
  billNo?: string
  /**
   * 账期文案（为空时不显示）
   * @default ''
   */
  period?: string
  /**
   * 应缴金额（保留 decimals 位小数；负数按 0 处理，非有限数字按 0 处理）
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
   * 缴费截止日期文案（为空时不显示）
   * @default ''
   */
  dueDate?: string
  /**
   * 逾期天数（向下取整且不小于 0，非有限数字按 0 处理；仅 overdue 状态且大于 0 时显示）
   * @default 0
   */
  overdueDays?: number | string
  /**
   * 状态（非法值回退为 unpaid）
   * @default 'unpaid'
   */
  status?: BillCardStatus
  /**
   * 自定义按钮文案（空则按状态使用内置文案）
   * @default ''
   */
  buttonText?: string
  /**
   * 自定义复制按钮文案（空则使用内置文案）
   * @default ''
   */
  copyText?: string
  /**
   * 是否显示复制账单号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮
   * @default true
   */
  isShowButton?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“账单”、标题、账单号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeBillCardEmits = {
  onClick: []
  onAction: [status: BillCardStatus]
  onCopy: [billNo: string]
}

export interface SeeBillCardExpose {
  /** 当前状态（非法值回退为 unpaid） */
  status: BillCardStatus
  /** 规范化后的应缴金额 */
  amount: number
  /** 格式化后的金额文本（不含货币符号） */
  amountText: string
  /** 复制账单号 */
  copy: () => void
}
