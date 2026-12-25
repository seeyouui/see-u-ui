/** SeeApprovalCard 状态 */
export type ApprovalCardStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn'

export interface SeeApprovalCardProps {
  /**
   * 审批标题
   * @default ''
   */
  title?: string
  /**
   * 审批单号（为空时不显示）
   * @default ''
   */
  approvalNo?: string
  /**
   * 申请人（为空时不显示）
   * @default ''
   */
  applicant?: string
  /**
   * 申请时间文案（为空时不显示）
   * @default ''
   */
  applyTime?: string
  /**
   * 金额（保留 decimals 位小数；负数按 0 处理，非有限数字按 0 处理；为 0 时不显示金额）
   * @default 0
   */
  amount?: number | string
  /**
   * 金额小数位数（向下取整并限制在 0-4，非有限数字按 2 处理）
   * @default 2
   */
  decimals?: number | string
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 申请事由（为空时不显示；最多显示 2 行，超出省略）
   * @default ''
   */
  reason?: string
  /**
   * 状态（非法值回退为 pending）
   * @default 'pending'
   */
  status?: ApprovalCardStatus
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
   * 是否显示复制审批单号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（待审批时为驳回与同意，其他状态为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“审批”、审批标题、审批单号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeApprovalCardEmits = {
  onClick: []
  onApprove: []
  onReject: []
  onDetail: [status: ApprovalCardStatus]
  onCopy: [approvalNo: string]
}

export interface SeeApprovalCardExpose {
  /** 当前状态（非法值回退为 pending） */
  status: ApprovalCardStatus
  /** 规范化后的金额 */
  amount: number
  /** 同意（仅 pending 状态且未禁用时触发 onApprove） */
  approve: () => void
  /** 驳回（仅 pending 状态且未禁用时触发 onReject） */
  reject: () => void
  /** 复制审批单号 */
  copy: () => void
}
