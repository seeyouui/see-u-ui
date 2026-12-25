/** SeeInviteCard 状态 */
export type InviteCardStatus = 'active' | 'completed' | 'expired'

export interface SeeInviteCardProps {
  /**
   * 标题（空则使用内置文案）
   * @default ''
   */
  title?: string
  /**
   * 说明文案
   * @default ''
   */
  desc?: string
  /**
   * 邀请码
   * @default ''
   */
  inviteCode?: string
  /**
   * 奖励说明文案
   * @default ''
   */
  rewardText?: string
  /**
   * 已邀请人数
   * @default 0
   */
  invited?: number
  /**
   * 累计奖励
   * @default 0
   */
  reward?: number
  /**
   * 邀请目标人数（大于 0 时显示进度条）
   * @default 0
   */
  target?: number
  /**
   * 状态
   * @default 'active'
   */
  status?: InviteCardStatus
  /**
   * 自定义状态文案（空则按状态使用内置文案）
   * @default ''
   */
  statusText?: string
  /**
   * 复制按钮文案（空则使用内置文案）
   * @default ''
   */
  copyText?: string
  /**
   * 邀请按钮文案（空则使用内置文案）
   * @default ''
   */
  inviteText?: string
  /**
   * 是否显示复制按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示邀请按钮
   * @default true
   */
  isShowInvite?: boolean
  /**
   * 是否禁用点击并隐藏操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeInviteCardEmits = {
  onClick: []
  onCopy: [code: string]
  onInvite: []
}

export interface SeeInviteCardExpose {
  /** 当前状态（非法值回退为 active） */
  status: InviteCardStatus
  /** 已邀请人数（向下取整且不小于 0） */
  invited: number
  /** 目标完成百分比（0-100 的整数） */
  percent: number
  /** 复制邀请码（与点击复制按钮行为一致） */
  copy: () => void
}
