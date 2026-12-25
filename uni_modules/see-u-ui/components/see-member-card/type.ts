/** SeeMemberCard 主题 */
export type MemberCardTheme = 'gold' | 'dark' | 'primary'

export interface SeeMemberCardProps {
  /**
   * 会员等级名称（如 黄金会员）
   * @default ''
   */
  level?: string
  /**
   * 会员昵称或卡号
   * @default ''
   */
  name?: string
  /**
   * 当前积分
   * @default 0
   */
  points?: number
  /**
   * 积分标签文案（空则使用内置文案）
   * @default ''
   */
  pointsLabel?: string
  /**
   * 当前成长值
   * @default 0
   */
  growth?: number
  /**
   * 升级所需成长值（小于等于 0 时不显示进度）
   * @default 0
   */
  nextGrowth?: number
  /**
   * 成长值说明（空且 nextGrowth 大于 0 时显示「成长值 growth/nextGrowth」）
   * @default ''
   */
  growthText?: string
  /**
   * 有效期说明
   * @default ''
   */
  expireText?: string
  /**
   * 是否显示操作按钮
   * @default true
   */
  isAction?: boolean
  /**
   * 操作按钮文案（空则使用内置文案）
   * @default ''
   */
  actionText?: string
  /**
   * 主题
   * @default 'gold'
   */
  theme?: MemberCardTheme
  /**
   * 是否禁用点击
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeMemberCardEmits = {
  onClick: []
  onAction: []
}

export interface SeeMemberCardExpose {
  /** 升级进度百分比（0-100 的整数） */
  progress: number
  /** 千分位格式化后的积分 */
  formattedPoints: string
}
