/** SeeTripCard 状态 */
export type TripCardStatus = 'pending' | 'approved' | 'rejected' | 'ongoing' | 'completed' | 'canceled'

export interface SeeTripCardProps {
  /**
   * 出差标题
   * @default ''
   */
  title?: string
  /**
   * 出差单号（为空时不显示）
   * @default ''
   */
  tripNo?: string
  /**
   * 申请人（为空时不显示）
   * @default ''
   */
  applicant?: string
  /**
   * 出发城市（与目的城市均为空时不显示行程）
   * @default ''
   */
  departure?: string
  /**
   * 目的城市（与出发城市均为空时不显示行程）
   * @default ''
   */
  destination?: string
  /**
   * 开始日期文案（为空时显示 -）
   * @default ''
   */
  startDate?: string
  /**
   * 结束日期文案（为空时显示 -）
   * @default ''
   */
  endDate?: string
  /**
   * 出差天数文案（如 3 天）
   * @default ''
   */
  duration?: string
  /**
   * 交通方式（为空时不显示）
   * @default ''
   */
  transport?: string
  /**
   * 预算文案（为空时不显示）
   * @default ''
   */
  budget?: string
  /**
   * 出差事由（为空时不显示；最多显示 2 行，超出省略）
   * @default ''
   */
  reason?: string
  /**
   * 状态（非法值回退为 pending）
   * @default 'pending'
   */
  status?: TripCardStatus
  /**
   * 是否为审批人视角（待审批时显示驳回与同意按钮；否则显示撤销按钮）
   * @default false
   */
  isApprover?: boolean
  /**
   * 自定义撤销按钮文案（空则使用内置文案）
   * @default ''
   */
  withdrawText?: string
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
   * 是否显示复制出差单号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（待审批时申请人为撤销、审批人为驳回与同意，其他状态为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“出差”、出差标题、出差单号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeTripCardEmits = {
  onClick: []
  onWithdraw: []
  onApprove: []
  onReject: []
  onDetail: [status: TripCardStatus]
  onCopy: [tripNo: string]
}

export interface SeeTripCardExpose {
  /** 当前状态（非法值回退为 pending） */
  status: TripCardStatus
  /** 撤销（仅 pending 状态、申请人视角且未禁用时触发 onWithdraw） */
  withdraw: () => void
  /** 同意（仅 pending 状态、审批人视角且未禁用时触发 onApprove） */
  approve: () => void
  /** 驳回（仅 pending 状态、审批人视角且未禁用时触发 onReject） */
  reject: () => void
  /** 复制出差单号 */
  copy: () => void
}
