/** SeePointsCard 状态 */
export type PointsCardStatus = 'active' | 'frozen' | 'expired'

export interface SeePointsCardProps {
  /**
   * 标题（空则使用内置“我的积分”）
   * @default ''
   */
  title?: string
  /**
   * 可用积分（向下取整且不小于 0，非有限数字按 0 处理）
   * @default 0
   */
  points?: number | string
  /**
   * 会员等级文案
   * @default ''
   */
  levelText?: string
  /**
   * 即将过期积分（向下取整且不小于 0，非有限数字按 0 处理；为 0 时不显示）
   * @default 0
   */
  expiringPoints?: number | string
  /**
   * 到期提示文案
   * @default ''
   */
  expireText?: string
  /**
   * 下一等级所需积分（大于 0 时显示升级进度）
   * @default 0
   */
  nextLevelPoints?: number | string
  /**
   * 状态
   * @default 'active'
   */
  status?: PointsCardStatus
  /**
   * 自定义兑换按钮文案
   * @default ''
   */
  redeemText?: string
  /**
   * 自定义明细按钮文案
   * @default ''
   */
  detailText?: string
  /**
   * 是否显示兑换按钮
   * @default true
   */
  isShowRedeem?: boolean
  /**
   * 是否显示明细按钮
   * @default true
   */
  isShowDetail?: boolean
  /**
   * 是否禁用点击与按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeePointsCardEmits = {
  onClick: []
  onRedeem: [points: number]
  onDetail: []
}

export interface SeePointsCardExpose {
  /** 当前状态（非法值回退为 active） */
  status: PointsCardStatus
  /** 规范化后的可用积分 */
  points: number
  /** 规范化后的即将过期积分 */
  expiringPoints: number
  /** 升级进度百分比（0-100，未设置下一等级所需积分时为 0） */
  percent: number
}
