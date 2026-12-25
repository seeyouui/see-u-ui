/** SeeParcelCard 状态 */
export type ParcelCardStatus = 'inTransit' | 'arrived' | 'pickedUp' | 'overdue' | 'returned'

export interface SeeParcelCardProps {
  /**
   * 快递公司名称
   * @default ''
   */
  courier?: string
  /**
   * 运单号（为空时不显示）
   * @default ''
   */
  trackingNo?: string
  /**
   * 取件码（为空时不显示）
   * @default ''
   */
  pickupCode?: string
  /**
   * 快递柜/驿站位置（为空时不显示）
   * @default ''
   */
  location?: string
  /**
   * 收件人（为空时不显示）
   * @default ''
   */
  recipient?: string
  /**
   * 到达时间文案（为空时不显示）
   * @default ''
   */
  arrivalTime?: string
  /**
   * 逾期/截止时间文案（为空时不显示）
   * @default ''
   */
  overdueTime?: string
  /**
   * 状态（非法值回退为 inTransit）
   * @default 'inTransit'
   */
  status?: ParcelCardStatus
  /**
   * 自定义查看物流按钮文案（空则使用内置文案）
   * @default ''
   */
  trackText?: string
  /**
   * 自定义取件按钮文案（空则使用内置文案）
   * @default ''
   */
  pickupText?: string
  /**
   * 自定义出示取件码按钮文案（空则使用内置文案）
   * @default ''
   */
  showCodeText?: string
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
   * 是否显示复制运单号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（运输中为查看物流，已到站/已逾期为出示取件码与取件，已取件/已退回为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“包裹”、快递公司、运单号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeParcelCardEmits = {
  onClick: []
  onTrack: [status: ParcelCardStatus]
  onPickup: [status: ParcelCardStatus]
  onShowCode: [status: ParcelCardStatus]
  onDetail: [status: ParcelCardStatus]
  onCopy: [trackingNo: string]
}

export interface SeeParcelCardExpose {
  /** 当前状态（非法值回退为 inTransit） */
  status: ParcelCardStatus
  /** 查看物流（仅 inTransit 状态且未禁用时触发 onTrack） */
  track: () => void
  /** 取件（仅 arrived/overdue 状态且未禁用时触发 onPickup） */
  pickup: () => void
  /** 出示取件码（仅 arrived/overdue 状态且未禁用时触发 onShowCode） */
  showCode: () => void
  /** 复制运单号 */
  copy: () => void
}
