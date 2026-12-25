/** SeePrescriptionCard 状态 */
export type PrescriptionCardStatus = 'pending' | 'approved' | 'dispensed' | 'expired' | 'rejected'

export interface SeePrescriptionCardProps {
  /**
   * 处方标题 / 诊断
   * @default ''
   */
  title?: string
  /**
   * 科室（为空时不显示）
   * @default ''
   */
  department?: string
  /**
   * 处方编号（为空时不显示）
   * @default ''
   */
  prescriptionNo?: string
  /**
   * 患者姓名（为空时不显示）
   * @default ''
   */
  patientName?: string
  /**
   * 医生姓名（为空时不显示）
   * @default ''
   */
  doctorName?: string
  /**
   * 开具日期文案（与有效期为空时不显示该行）
   * @default ''
   */
  issueDate?: string
  /**
   * 有效期日期文案（与开具日期为空时不显示该行）
   * @default ''
   */
  expiryDate?: string
  /**
   * 用药摘要（与药品数量为空时不显示用药行）
   * @default ''
   */
  medicationSummary?: string
  /**
   * 药品数量（非负有限数字或数字字符串向下取整并显示为“共 N 种”，非数字字符串原样显示，为空、负数或非有限数字不显示）
   * @default ''
   */
  itemCount?: number | string
  /**
   * 费用金额（非负有限数字或数字字符串保留两位小数并加货币符号，非数字字符串原样显示，为空、负数或非有限数字不显示）
   * @default ''
   */
  amount?: number | string
  /**
   * 货币符号（费用金额为数字时使用）
   * @default '¥'
   */
  currency?: string
  /**
   * 状态（非法值回退为 pending）
   * @default 'pending'
   */
  status?: PrescriptionCardStatus
  /**
   * 自定义购药/配药按钮文案（空则使用内置文案）
   * @default ''
   */
  dispenseText?: string
  /**
   * 自定义再次开方按钮文案（空则使用内置文案）
   * @default ''
   */
  reorderText?: string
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
   * 是否显示复制处方编号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（已审核为购药/配药，已配药与已过期为查看详情与再次开方，待审核与已驳回为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“处方”、标题、处方编号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeePrescriptionCardEmits = {
  onClick: []
  onDispense: [status: PrescriptionCardStatus]
  onReorder: [status: PrescriptionCardStatus]
  onDetail: [status: PrescriptionCardStatus]
  onCopy: [prescriptionNo: string]
}

export interface SeePrescriptionCardExpose {
  /** 当前状态（非法值回退为 pending） */
  status: PrescriptionCardStatus
  /** 购药/配药（仅 approved 状态且未禁用时触发 onDispense） */
  dispense: () => void
  /** 再次开方（仅 dispensed 或 expired 状态且未禁用时触发 onReorder） */
  reorder: () => void
  /** 查看详情（仅 pending、dispensed、expired 或 rejected 状态且未禁用时触发 onDetail） */
  detail: () => void
  /** 复制处方编号 */
  copy: () => void
}
