/** SeeReceiptCard 状态 */
export type ReceiptCardStatus = 'pending' | 'issued' | 'void'

/** SeeReceiptCard 明细项 */
export interface ReceiptCardItem {
  /** 明细名称 */
  label: string
  /** 明细内容 */
  value: string
}

export interface SeeReceiptCardProps {
  /**
   * 商户名称
   * @default ''
   */
  merchant?: string
  /**
   * 小票编号
   * @default ''
   */
  receiptNo?: string
  /**
   * 交易时间文案
   * @default ''
   */
  timeText?: string
  /**
   * 合计金额
   * @default 0
   */
  amount?: number | string
  /**
   * 金额小数位数（0-4）
   * @default 2
   */
  decimals?: number
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 明细列表
   * @default []
   */
  items?: ReceiptCardItem[]
  /**
   * 状态
   * @default 'issued'
   */
  status?: ReceiptCardStatus
  /**
   * 自定义按钮文案（空则按状态使用内置文案）
   * @default ''
   */
  buttonText?: string
  /**
   * 是否显示操作按钮
   * @default true
   */
  isShowButton?: boolean
  /**
   * 是否禁用点击与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeReceiptCardEmits = {
  onClick: []
  onAction: [status: ReceiptCardStatus]
}

export interface SeeReceiptCardExpose {
  /** 当前状态（非法值回退为 issued） */
  status: ReceiptCardStatus
  /** 格式化后的合计金额（不含货币符号） */
  amount: string
  /** 有效明细条数 */
  itemCount: number
}
