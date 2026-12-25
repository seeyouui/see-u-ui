/** SeeContractCard 状态 */
export type ContractCardStatus = 'draft' | 'pending' | 'active' | 'expired' | 'terminated'

export interface SeeContractCardProps {
  /**
   * 合同名称
   * @default ''
   */
  name?: string
  /**
   * 合同编号（为空时不显示）
   * @default ''
   */
  contractNo?: string
  /**
   * 签约方（为空时不显示）
   * @default ''
   */
  party?: string
  /**
   * 合同开始日期文案
   * @default ''
   */
  startDate?: string
  /**
   * 合同结束日期文案
   * @default ''
   */
  endDate?: string
  /**
   * 合同金额（保留 decimals 位小数；负数按 0 处理，非有限数字按 0 处理；为 0 时不显示金额）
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
   * 签署进度（向下取整并限制在 0-100，非有限数字按 0 处理；仅 pending 状态显示）
   * @default 0
   */
  signProgress?: number | string
  /**
   * 状态（非法值回退为 draft）
   * @default 'draft'
   */
  status?: ContractCardStatus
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
   * 是否显示复制合同编号按钮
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
   * 无障碍标签（为空时由“合同”、合同名称、合同编号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeContractCardEmits = {
  onClick: []
  onAction: [status: ContractCardStatus]
  onCopy: [contractNo: string]
}

export interface SeeContractCardExpose {
  /** 当前状态（非法值回退为 draft） */
  status: ContractCardStatus
  /** 规范化后的合同金额 */
  amount: number
  /** 规范化后的签署进度（0-100 的整数） */
  signProgress: number
  /** 复制合同编号 */
  copy: () => void
}
