/** SeeWarrantyCard 状态 */
export type WarrantyCardStatus = 'active' | 'expiring' | 'expired' | 'claimed'

export interface SeeWarrantyCardProps {
  /**
   * 商品名称
   * @default ''
   */
  name?: string
  /**
   * 商品图片地址（为空时不显示）
   * @default ''
   */
  image?: string
  /**
   * 保修单号（为空时不显示）
   * @default ''
   */
  warrantyNo?: string
  /**
   * 保修开始日期文案
   * @default ''
   */
  startDate?: string
  /**
   * 保修结束日期文案
   * @default ''
   */
  endDate?: string
  /**
   * 剩余天数（向下取整且不小于 0，非有限数字按 0 处理；大于总天数时按总天数处理）
   * @default 0
   */
  remainingDays?: number | string
  /**
   * 保修总天数（向下取整且不小于 0，非有限数字按 0 处理；为 0 时不显示进度条）
   * @default 0
   */
  totalDays?: number | string
  /**
   * 保障范围说明（为空时不显示）
   * @default ''
   */
  coverage?: string
  /**
   * 状态（非法值回退为 active）
   * @default 'active'
   */
  status?: WarrantyCardStatus
  /**
   * 自定义按钮文案（空则按状态使用内置文案）
   * @default ''
   */
  buttonText?: string
  /**
   * 自定义复制按钮文案（空则使用内置文案）
   * @default ''
   */
  copyText?: string
  /**
   * 是否显示复制保修单号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮
   * @default true
   */
  isShowButton?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“保修卡”、商品名称、保修单号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeWarrantyCardEmits = {
  onClick: []
  onAction: [status: WarrantyCardStatus]
  onCopy: [warrantyNo: string]
}

export interface SeeWarrantyCardExpose {
  /** 当前状态（非法值回退为 active） */
  status: WarrantyCardStatus
  /** 规范化后的剩余天数 */
  remainingDays: number
  /** 已使用进度百分比（0-100 的整数） */
  percent: number
  /** 复制保修单号 */
  copy: () => void
}
