/** SeeRefund 退款状态 */
export type RefundStatus = 'applied' | 'processing' | 'returning' | 'refunded' | 'rejected'

/** 退款进度节点 */
export interface RefundStep {
  /** 节点文案 */
  title: string
  /** 节点时间 */
  time?: string
}

export interface SeeRefundProps {
  /**
   * 退款状态
   * @default 'applied'
   */
  status?: RefundStatus
  /**
   * 自定义状态文案（空则按 status 使用内置文案）
   * @default ''
   */
  statusText?: string
  /**
   * 状态说明
   * @default ''
   */
  description?: string
  /**
   * 退款金额
   * @default ''
   */
  amount?: number | string
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 退款原因
   * @default ''
   */
  reason?: string
  /**
   * 退款单号
   * @default ''
   */
  refundNo?: string
  /**
   * 是否显示复制退款单号
   * @default true
   */
  isCopyable?: boolean
  /**
   * 退款进度节点（按时间顺序）
   * @default []
   */
  steps?: RefundStep[]
  /**
   * 当前进度节点下标（0 起，-1 表示最后一个节点）
   * @default -1
   */
  current?: number
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeRefundEmits = {
  onClick: []
  onCopy: [refundNo: string]
}

export interface SeeRefundExpose {
  /** 当前状态文案 */
  statusLabel: string
  /** 复制退款单号 */
  copy: () => void
}
