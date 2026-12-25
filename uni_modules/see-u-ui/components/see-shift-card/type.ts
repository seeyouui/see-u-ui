/** SeeShiftCard 状态 */
export type ShiftCardStatus = 'upcoming' | 'onDuty' | 'completed' | 'swapped' | 'off'

export interface SeeShiftCardProps {
  /**
   * 班次名称/标题
   * @default ''
   */
  title?: string
  /**
   * 班次编号（为空时不显示）
   * @default ''
   */
  shiftCode?: string
  /**
   * 日期文案（与 weekday 都为空时不显示日期行）
   * @default ''
   */
  date?: string
  /**
   * 星期文案（与 date 以空格拼接显示）
   * @default ''
   */
  weekday?: string
  /**
   * 开始时间文案（为空时显示 -）
   * @default ''
   */
  startTime?: string
  /**
   * 结束时间文案（为空时显示 -）
   * @default ''
   */
  endTime?: string
  /**
   * 班次时长文案（如 8 小时）
   * @default ''
   */
  duration?: string
  /**
   * 地点/岗位（为空时不显示）
   * @default ''
   */
  location?: string
  /**
   * 值班人（为空时不显示）
   * @default ''
   */
  assignee?: string
  /**
   * 交接备注（为空时不显示；最多显示 2 行，超出省略）
   * @default ''
   */
  note?: string
  /**
   * 状态（非法值回退为 upcoming）
   * @default 'upcoming'
   */
  status?: ShiftCardStatus
  /**
   * 自定义换班按钮文案（空则使用内置文案）
   * @default ''
   */
  swapText?: string
  /**
   * 自定义申请调整按钮文案（空则使用内置文案）
   * @default ''
   */
  requestChangeText?: string
  /**
   * 自定义签到按钮文案（空则使用内置文案）
   * @default ''
   */
  checkInText?: string
  /**
   * 自定义交接按钮文案（空则使用内置文案）
   * @default ''
   */
  handoffText?: string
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
   * 是否显示复制班次编号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（待上班为申请调整与换班，值班中为交接与签到，已完成/已换班/休息为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“排班”、班次名称、班次编号、日期与星期、状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeShiftCardEmits = {
  onClick: []
  onSwap: [status: ShiftCardStatus]
  onRequestChange: [status: ShiftCardStatus]
  onCheckIn: [status: ShiftCardStatus]
  onHandoff: [status: ShiftCardStatus]
  onDetail: [status: ShiftCardStatus]
  onCopy: [shiftCode: string]
}

export interface SeeShiftCardExpose {
  /** 当前状态（非法值回退为 upcoming） */
  status: ShiftCardStatus
  /** 换班（仅 upcoming 状态且未禁用时触发 onSwap） */
  swap: () => void
  /** 申请调整（仅 upcoming 状态且未禁用时触发 onRequestChange） */
  requestChange: () => void
  /** 签到（仅 onDuty 状态且未禁用时触发 onCheckIn） */
  checkIn: () => void
  /** 交接（仅 onDuty 状态且未禁用时触发 onHandoff） */
  handoff: () => void
  /** 复制班次编号 */
  copy: () => void
}
