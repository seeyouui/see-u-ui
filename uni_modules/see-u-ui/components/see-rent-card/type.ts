/** SeeRentCard 状态 */
export type RentCardStatus = 'active' | 'dueSoon' | 'overdue' | 'renewing' | 'ended'

export interface SeeRentCardProps {
  /**
   * 房源 / 单元标题
   * @default ''
   */
  title?: string
  /**
   * 合同编号（为空时不显示）
   * @default ''
   */
  contractNo?: string
  /**
   * 房东 / 经纪人（为空时不显示）
   * @default ''
   */
  landlord?: string
  /**
   * 月租金（保留 decimals 位小数；负数按 0 处理，非有限数字按 0 处理）
   * @default 0
   */
  rent?: number | string
  /**
   * 金额小数位数（向下取整并限制在 0-4，非有限数字按 2 处理）
   * @default 2
   */
  decimals?: number | string
  /**
   * 货币符号（为空时不显示）
   * @default '¥'
   */
  currency?: string
  /**
   * 租期文案（为空时不显示）
   * @default ''
   */
  period?: string
  /**
   * 下次应付日文案（为空时不显示）
   * @default ''
   */
  dueDate?: string
  /**
   * 地址（为空时不显示）
   * @default ''
   */
  address?: string
  /**
   * 状态（非法值回退为 active）
   * @default 'active'
   */
  status?: RentCardStatus
  /**
   * 自定义缴纳租金按钮文案（空则使用内置文案）
   * @default ''
   */
  payText?: string
  /**
   * 自定义续租按钮文案（空则使用内置文案）
   * @default ''
   */
  renewText?: string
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
   * 是否显示复制合同编号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（即将到期与已逾期为查看详情与缴纳租金，履约中与续租中为查看详情与续租，已结束为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“租赁卡片”、标题、合同编号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeRentCardEmits = {
  onClick: []
  onPay: [status: RentCardStatus]
  onRenew: [status: RentCardStatus]
  onDetail: [status: RentCardStatus]
  onCopy: [contractNo: string]
}

export interface SeeRentCardExpose {
  /** 当前状态（非法值回退为 active） */
  status: RentCardStatus
  /** 规范化后的月租金 */
  rent: number
  /** 格式化后的月租金文本（不含货币符号） */
  rentText: string
  /** 缴纳租金（仅 dueSoon 或 overdue 状态且未禁用时触发 onPay） */
  pay: () => void
  /** 续租（仅 active 或 renewing 状态且未禁用时触发 onRenew） */
  renew: () => void
  /** 查看详情（未禁用时触发 onDetail） */
  detail: () => void
  /** 复制合同编号 */
  copy: () => void
}
