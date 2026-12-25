/** SeeVisitorCard 状态 */
export type VisitorCardStatus = 'pending' | 'approved' | 'checkedIn' | 'completed' | 'rejected' | 'expired'

export interface SeeVisitorCardProps {
  /**
   * 访客姓名
   * @default ''
   */
  visitorName?: string
  /**
   * 访客单位（为空时不显示）
   * @default ''
   */
  company?: string
  /**
   * 访客电话（为空时不显示）
   * @default ''
   */
  phone?: string
  /**
   * 访客单号/通行码（为空时不显示）
   * @default ''
   */
  visitNo?: string
  /**
   * 被访人（为空时不显示）
   * @default ''
   */
  host?: string
  /**
   * 来访时间文案（为空时不显示）
   * @default ''
   */
  visitTime?: string
  /**
   * 来访地点/门岗（为空时不显示）
   * @default ''
   */
  location?: string
  /**
   * 来访事由（为空时不显示；最多显示 2 行，超出省略）
   * @default ''
   */
  purpose?: string
  /**
   * 状态（非法值回退为 pending）
   * @default 'pending'
   */
  status?: VisitorCardStatus
  /**
   * 是否为审批人视角（待审批时显示驳回与同意按钮；否则显示取消预约按钮）
   * @default false
   */
  isApprover?: boolean
  /**
   * 自定义取消预约按钮文案（空则使用内置文案）
   * @default ''
   */
  cancelText?: string
  /**
   * 自定义同意按钮文案（空则使用内置文案）
   * @default ''
   */
  approveText?: string
  /**
   * 自定义驳回按钮文案（空则使用内置文案）
   * @default ''
   */
  rejectText?: string
  /**
   * 自定义出示通行证按钮文案（空则使用内置文案）
   * @default ''
   */
  passText?: string
  /**
   * 自定义签到按钮文案（空则使用内置文案）
   * @default ''
   */
  checkInText?: string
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
   * 是否显示复制访客单号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（待审批时访客为取消预约、审批人为驳回与同意，已通过为出示通行证与签到，其他状态为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“访客”、访客姓名、访客单号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeVisitorCardEmits = {
  onClick: []
  onCancel: []
  onApprove: []
  onReject: []
  onShowPass: []
  onCheckIn: []
  onDetail: [status: VisitorCardStatus]
  onCopy: [visitNo: string]
}

export interface SeeVisitorCardExpose {
  /** 当前状态（非法值回退为 pending） */
  status: VisitorCardStatus
  /** 取消预约（仅 pending 状态、访客视角且未禁用时触发 onCancel） */
  cancel: () => void
  /** 同意（仅 pending 状态、审批人视角且未禁用时触发 onApprove） */
  approve: () => void
  /** 驳回（仅 pending 状态、审批人视角且未禁用时触发 onReject） */
  reject: () => void
  /** 出示通行证（仅 approved 状态且未禁用时触发 onShowPass） */
  showPass: () => void
  /** 签到（仅 approved 状态且未禁用时触发 onCheckIn） */
  checkIn: () => void
  /** 复制访客单号 */
  copy: () => void
}
