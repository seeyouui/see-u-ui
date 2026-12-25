/** SeeMeetingCard 状态 */
export type MeetingCardStatus = 'upcoming' | 'ongoing' | 'ended' | 'canceled'

export interface SeeMeetingCardProps {
  /**
   * 会议标题
   * @default ''
   */
  title?: string
  /**
   * 会议号/会议 ID（为空时不显示）
   * @default ''
   */
  meetingNo?: string
  /**
   * 组织者（为空时不显示）
   * @default ''
   */
  organizer?: string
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
   * 会议时长文案（如 1 小时、30 分钟）
   * @default ''
   */
  duration?: string
  /**
   * 会议室/地点（线上会议且为空时显示“线上会议”；线下且为空时不显示地点行）
   * @default ''
   */
  location?: string
  /**
   * 是否为线上会议（显示“线上会议”标记；加入按钮默认文案为“加入会议”，线下为“签到”）
   * @default false
   */
  isOnline?: boolean
  /**
   * 参会人数（数字会追加单位；字符串原样显示；为空、负数或非有限数字时不显示）
   * @default ''
   */
  attendeeCount?: number | string
  /**
   * 状态（非法值回退为 upcoming）
   * @default 'upcoming'
   */
  status?: MeetingCardStatus
  /**
   * 自定义加入/签到按钮文案（空则线上使用“加入会议”，线下使用“签到”）
   * @default ''
   */
  joinText?: string
  /**
   * 自定义取消按钮文案（空则使用内置文案）
   * @default ''
   */
  cancelText?: string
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
   * 是否显示复制会议号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（未开始为取消与加入/签到，进行中为加入/签到，已结束与已取消为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“会议”、会议标题、会议号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeMeetingCardEmits = {
  onClick: []
  onJoin: [status: MeetingCardStatus]
  onCancel: []
  onDetail: [status: MeetingCardStatus]
  onCopy: [meetingNo: string]
}

export interface SeeMeetingCardExpose {
  /** 当前状态（非法值回退为 upcoming） */
  status: MeetingCardStatus
  /** 加入/签到（仅 upcoming 或 ongoing 状态且未禁用时触发 onJoin） */
  join: () => void
  /** 取消（仅 upcoming 状态且未禁用时触发 onCancel） */
  cancel: () => void
  /** 复制会议号 */
  copy: () => void
}
