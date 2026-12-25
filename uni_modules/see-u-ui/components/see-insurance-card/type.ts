/** SeeInsuranceCard 状态 */
export type InsuranceCardStatus = 'pending' | 'active' | 'expired' | 'surrendered'

export interface SeeInsuranceCardProps {
  /**
   * 保单名称
   * @default ''
   */
  policyName?: string
  /**
   * 保单号（为空时不显示）
   * @default ''
   */
  policyNo?: string
  /**
   * 被保险人（为空时不显示）
   * @default ''
   */
  insured?: string
  /**
   * 保障开始日期文案
   * @default ''
   */
  startDate?: string
  /**
   * 保障结束日期文案
   * @default ''
   */
  endDate?: string
  /**
   * 保额（保留 decimals 位小数；负数按 0 处理，非有限数字按 0 处理；为 0 时不显示保额）
   * @default 0
   */
  coverage?: number | string
  /**
   * 保费（保留 decimals 位小数；负数按 0 处理，非有限数字按 0 处理；为 0 时不显示保费）
   * @default 0
   */
  premium?: number | string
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
   * 剩余保障天数（向下取整；负数或非有限数字视为未设置；仅 active 状态且已设置时显示）
   * @default -1
   */
  daysLeft?: number | string
  /**
   * 状态（非法值回退为 pending）
   * @default 'pending'
   */
  status?: InsuranceCardStatus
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
   * 是否显示复制保单号按钮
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
   * 无障碍标签（为空时由“保单”、保单名称、保单号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeInsuranceCardEmits = {
  onClick: []
  onAction: [status: InsuranceCardStatus]
  onCopy: [policyNo: string]
}

export interface SeeInsuranceCardExpose {
  /** 当前状态（非法值回退为 pending） */
  status: InsuranceCardStatus
  /** 规范化后的保额 */
  coverage: number
  /** 规范化后的保费 */
  premium: number
  /** 规范化后的剩余保障天数（未设置时为 -1） */
  daysLeft: number
  /** 复制保单号 */
  copy: () => void
}
