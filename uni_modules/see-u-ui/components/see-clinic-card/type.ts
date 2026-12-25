/** SeeClinicCard 状态 */
export type ClinicCardStatus = 'booked' | 'waiting' | 'inProgress' | 'completed' | 'canceled' | 'missed'

export interface SeeClinicCardProps {
  /**
   * 医院名称
   * @default ''
   */
  hospital?: string
  /**
   * 科室（为空时不显示）
   * @default ''
   */
  department?: string
  /**
   * 医生姓名（与职称为空时不显示医生行）
   * @default ''
   */
  doctorName?: string
  /**
   * 医生职称（与姓名为空时不显示医生行）
   * @default ''
   */
  doctorTitle?: string
  /**
   * 就诊号 / 排队号（为空时不显示）
   * @default ''
   */
  queueNo?: string
  /**
   * 就诊人姓名（为空时不显示）
   * @default ''
   */
  patientName?: string
  /**
   * 就诊时间文案（与诊室为空时不显示该行）
   * @default ''
   */
  appointmentTime?: string
  /**
   * 诊室 / 楼层（与就诊时间为空时不显示该行）
   * @default ''
   */
  room?: string
  /**
   * 挂号费（非负有限数字或数字字符串保留两位小数并加货币符号，非数字字符串原样显示，为空、负数或非有限数字不显示）
   * @default ''
   */
  fee?: number | string
  /**
   * 货币符号（挂号费为数字时使用）
   * @default '¥'
   */
  currency?: string
  /**
   * 状态（非法值回退为 booked）
   * @default 'booked'
   */
  status?: ClinicCardStatus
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
   * 自定义查看排队按钮文案（空则使用内置文案）
   * @default ''
   */
  viewQueueText?: string
  /**
   * 自定义查看详情按钮文案（空则使用内置文案）
   * @default ''
   */
  detailText?: string
  /**
   * 自定义查看报告按钮文案（空则使用内置文案）
   * @default ''
   */
  reportText?: string
  /**
   * 自定义重新预约按钮文案（空则使用内置文案）
   * @default ''
   */
  rebookText?: string
  /**
   * 自定义复制按钮文案（空则使用内置文案）
   * @default ''
   */
  copyText?: string
  /**
   * 是否显示复制就诊号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（已预约为取消预约与签到，候诊中为查看排队，就诊中为查看详情，已完成为重新预约与查看报告，已取消与已过号为查看详情与重新预约）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“就诊”、医院、科室、就诊号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeClinicCardEmits = {
  onClick: []
  onCancel: [status: ClinicCardStatus]
  onCheckIn: [status: ClinicCardStatus]
  onViewQueue: [status: ClinicCardStatus]
  onDetail: [status: ClinicCardStatus]
  onReport: [status: ClinicCardStatus]
  onRebook: [status: ClinicCardStatus]
  onCopy: [queueNo: string]
}

export interface SeeClinicCardExpose {
  /** 当前状态（非法值回退为 booked） */
  status: ClinicCardStatus
  /** 取消预约（仅 booked 状态且未禁用时触发 onCancel） */
  cancel: () => void
  /** 签到（仅 booked 状态且未禁用时触发 onCheckIn） */
  checkIn: () => void
  /** 查看排队（仅 waiting 状态且未禁用时触发 onViewQueue） */
  viewQueue: () => void
  /** 查看报告（仅 completed 状态且未禁用时触发 onReport） */
  report: () => void
  /** 重新预约（仅 completed、canceled 或 missed 状态且未禁用时触发 onRebook） */
  rebook: () => void
  /** 复制就诊号 */
  copy: () => void
}
