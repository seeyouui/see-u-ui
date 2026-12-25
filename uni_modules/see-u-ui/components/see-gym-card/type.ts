/** SeeGymCard 状态 */
export type GymCardStatus = 'active' | 'booked' | 'checkedIn' | 'completed' | 'expired' | 'frozen'

/** SeeGymCard 剩余量单位 */
export type GymCardRemainingUnit = 'sessions' | 'days'

export interface SeeGymCardProps {
  /**
   * 场馆名称
   * @default ''
   */
  venue?: string
  /**
   * 课程 / 套餐名称（为空时不显示）
   * @default ''
   */
  plan?: string
  /**
   * 卡号 / 预约码（为空时不显示）
   * @default ''
   */
  cardCode?: string
  /**
   * 教练（为空时不显示）
   * @default ''
   */
  coach?: string
  /**
   * 时间 / 有效期文案（为空时不显示）
   * @default ''
   */
  period?: string
  /**
   * 剩余次数 / 天数（非负有限数字或数字字符串向下取整并按 remainingUnit 显示为“N 次”或“N 天”，非数字字符串原样显示，为空、负数或非有限数字不显示）
   * @default ''
   */
  remaining?: number | string
  /**
   * 剩余量单位（sessions 为次数，days 为天数；非法值按 sessions 处理）
   * @default 'sessions'
   */
  remainingUnit?: GymCardRemainingUnit
  /**
   * 位置（为空时不显示）
   * @default ''
   */
  location?: string
  /**
   * 状态（非法值回退为 active）
   * @default 'active'
   */
  status?: GymCardStatus
  /**
   * 自定义预约按钮文案（空则使用内置文案）
   * @default ''
   */
  bookText?: string
  /**
   * 自定义取消预约按钮文案（空则使用内置文案）
   * @default ''
   */
  cancelText?: string
  /**
   * 自定义签到按钮文案（空则使用内置文案）
   * @default ''
   */
  checkInText?: string
  /**
   * 自定义续费按钮文案（空则使用内置文案）
   * @default ''
   */
  renewText?: string
  /**
   * 自定义解冻按钮文案（空则使用内置文案）
   * @default ''
   */
  unfreezeText?: string
  /**
   * 自定义评价按钮文案（空则使用内置文案）
   * @default ''
   */
  reviewText?: string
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
   * 是否显示复制卡号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（已预约为取消预约与签到，生效中为查看详情与预约，已过期为查看详情与续费，已冻结为查看详情与解冻，已签到与已完成为查看详情与评价）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“健身卡”、场馆名称、卡号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeGymCardEmits = {
  onClick: []
  onBook: [status: GymCardStatus]
  onCancel: [status: GymCardStatus]
  onCheckIn: [status: GymCardStatus]
  onRenew: [status: GymCardStatus]
  onUnfreeze: [status: GymCardStatus]
  onReview: [status: GymCardStatus]
  onDetail: [status: GymCardStatus]
  onCopy: [cardCode: string]
}

export interface SeeGymCardExpose {
  /** 当前状态（非法值回退为 active） */
  status: GymCardStatus
  /** 预约（仅 active 状态且未禁用时触发 onBook） */
  book: () => void
  /** 取消预约（仅 booked 状态且未禁用时触发 onCancel） */
  cancel: () => void
  /** 签到（仅 booked 状态且未禁用时触发 onCheckIn） */
  checkIn: () => void
  /** 续费（仅 expired 状态且未禁用时触发 onRenew） */
  renew: () => void
  /** 解冻（仅 frozen 状态且未禁用时触发 onUnfreeze） */
  unfreeze: () => void
  /** 评价（仅 checkedIn 或 completed 状态且未禁用时触发 onReview） */
  review: () => void
  /** 查看详情（除 booked 状态外且未禁用时触发 onDetail） */
  detail: () => void
  /** 复制卡号 / 预约码 */
  copy: () => void
}
