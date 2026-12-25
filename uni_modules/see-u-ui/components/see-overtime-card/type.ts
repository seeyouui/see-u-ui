/** SeeOvertimeCard 状态 */
export type OvertimeCardStatus = 'pending' | 'approved' | 'rejected' | 'canceled'

/** SeeOvertimeCard 补偿方式 */
export type OvertimeCardCompensation = 'pay' | 'compOff'

export interface SeeOvertimeCardProps {
  /**
   * 加班标题
   * @default ''
   */
  title?: string
  /**
   * 加班单号（为空时不显示）
   * @default ''
   */
  overtimeNo?: string
  /**
   * 申请人（为空时不显示）
   * @default ''
   */
  applicant?: string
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
   * 加班时长（数字按“小时”单位显示，字符串原样显示；为空、负数或非有限数字时不显示）
   * @default ''
   */
  hours?: number | string
  /**
   * 补偿方式（pay 加班费 / compOff 调休；为空或非法值时不显示）
   * @default ''
   */
  compensation?: OvertimeCardCompensation | ''
  /**
   * 加班事由（为空时不显示；最多显示 2 行，超出省略）
   * @default ''
   */
  reason?: string
  /**
   * 状态（非法值回退为 pending）
   * @default 'pending'
   */
  status?: OvertimeCardStatus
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
   * 是否显示复制加班单号按钮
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
   * 无障碍标签（为空时由“加班”、加班标题、加班单号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeOvertimeCardEmits = {
  onClick: []
  onWithdraw: []
  onApprove: []
  onReject: []
  onDetail: [status: OvertimeCardStatus]
  onCopy: [overtimeNo: string]
}

export interface SeeOvertimeCardExpose {
  /** 当前状态（非法值回退为 pending） */
  status: OvertimeCardStatus
  /** 撤销（仅 pending 状态、申请人视角且未禁用时触发 onWithdraw） */
  withdraw: () => void
  /** 同意（仅 pending 状态、审批人视角且未禁用时触发 onApprove） */
  approve: () => void
  /** 驳回（仅 pending 状态、审批人视角且未禁用时触发 onReject） */
  reject: () => void
  /** 复制加班单号 */
  copy: () => void
}
