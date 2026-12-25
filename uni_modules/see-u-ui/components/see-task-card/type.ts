/** SeeTaskCard 状态 */
export type TaskCardStatus = 'todo' | 'doing' | 'claimable' | 'claimed'

export interface SeeTaskCardProps {
  /**
   * 任务标题
   * @default ''
   */
  title?: string
  /**
   * 任务说明
   * @default ''
   */
  desc?: string
  /**
   * 奖励文案（如 +20 积分）
   * @default ''
   */
  rewardText?: string
  /**
   * 当前进度
   * @default 0
   */
  current?: number
  /**
   * 目标进度（大于 0 时显示进度条）
   * @default 0
   */
  target?: number
  /**
   * 状态
   * @default 'todo'
   */
  status?: TaskCardStatus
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

export type SeeTaskCardEmits = {
  onClick: []
  onAction: [status: TaskCardStatus]
}

export interface SeeTaskCardExpose {
  /** 当前状态（非法值回退为 todo） */
  status: TaskCardStatus
  /** 当前进度（向下取整且不小于 0） */
  current: number
  /** 完成百分比（0-100 的整数） */
  percent: number
}
