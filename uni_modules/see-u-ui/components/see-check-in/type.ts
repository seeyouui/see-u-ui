/** SeeCheckIn 单日签到项 */
export interface CheckInDay {
  /** 日期文案（空则显示“第 n 天”） */
  label?: string
  /** 是否已签到 */
  isChecked?: boolean
  /** 是否今天 */
  isToday?: boolean
  /** 未签到时显示的奖励文案（如 +5） */
  reward?: string
}

export interface SeeCheckInProps {
  /**
   * 标题（空则使用内置文案）
   * @default ''
   */
  title?: string
  /**
   * 连续签到天数
   * @default 0
   */
  streak?: number
  /**
   * 每日签到列表
   * @default []
   */
  days?: CheckInDay[]
  /**
   * 今天是否已签到
   * @default false
   */
  isCheckedToday?: boolean
  /**
   * 签到按钮文案（空则使用内置文案）
   * @default ''
   */
  buttonText?: string
  /**
   * 已签到按钮文案（空则使用内置文案）
   * @default ''
   */
  checkedText?: string
  /**
   * 底部提示文案
   * @default ''
   */
  tip?: string
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeCheckInEmits = {
  onCheckIn: []
  onDayClick: [index: number]
}

export interface SeeCheckInExpose {
  /** 连续签到天数（非法值归零） */
  streak: number
  /** 已签到的天数 */
  checkedCount: number
  /** 当前按钮文案 */
  buttonLabel: string
}
