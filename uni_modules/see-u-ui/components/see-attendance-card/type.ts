/** SeeAttendanceCard 状态 */
export type AttendanceCardStatus = 'pending' | 'normal' | 'late' | 'early' | 'absent' | 'leave'

export interface SeeAttendanceCardProps {
  /**
   * 日期/班次标题（如 12-25 周五 · 早班）
   * @default ''
   */
  title?: string
  /**
   * 地点/Wi-Fi 标签（为空时不显示）
   * @default ''
   */
  location?: string
  /**
   * 上班打卡时间（为空时显示 -；待打卡且为空时显示上班打卡按钮，否则显示下班打卡按钮）
   * @default ''
   */
  clockInTime?: string
  /**
   * 下班打卡时间（为空时显示 -）
   * @default ''
   */
  clockOutTime?: string
  /**
   * 工作时长文案（如 8 小时 30 分）
   * @default ''
   */
  duration?: string
  /**
   * 备注（为空时不显示；最多显示 2 行，超出省略）
   * @default ''
   */
  note?: string
  /**
   * 状态（非法值回退为 pending）
   * @default 'pending'
   */
  status?: AttendanceCardStatus
  /**
   * 自定义上班打卡按钮文案（空则使用内置文案）
   * @default ''
   */
  clockInText?: string
  /**
   * 自定义下班打卡按钮文案（空则使用内置文案）
   * @default ''
   */
  clockOutText?: string
  /**
   * 自定义补卡按钮文案（空则使用内置文案）
   * @default ''
   */
  supplementText?: string
  /**
   * 自定义申诉按钮文案（空则使用内置文案）
   * @default ''
   */
  appealText?: string
  /**
   * 自定义查看详情按钮文案（空则使用内置文案）
   * @default ''
   */
  detailText?: string
  /**
   * 是否显示操作按钮（待打卡为上班/下班打卡，迟到/早退/缺勤为补卡与申诉，正常与请假为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“考勤”、日期/班次标题与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeAttendanceCardEmits = {
  onClick: []
  onClockIn: []
  onClockOut: []
  onSupplement: [status: AttendanceCardStatus]
  onAppeal: [status: AttendanceCardStatus]
  onDetail: [status: AttendanceCardStatus]
}

export interface SeeAttendanceCardExpose {
  /** 当前状态（非法值回退为 pending） */
  status: AttendanceCardStatus
  /** 上班打卡（仅 pending 状态、未上班打卡且未禁用时触发 onClockIn） */
  clockIn: () => void
  /** 下班打卡（仅 pending 状态、已上班打卡且未禁用时触发 onClockOut） */
  clockOut: () => void
  /** 补卡（仅 late/early/absent 状态且未禁用时触发 onSupplement） */
  supplement: () => void
  /** 申诉（仅 late/early/absent 状态且未禁用时触发 onAppeal） */
  appeal: () => void
}
