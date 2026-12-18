/** SeeInvoice 发票抬头类型 */
export type InvoiceType = 'personal' | 'company'

export interface SeeInvoiceProps {
  /**
   * 抬头类型：personal 个人 / company 企业
   * @default 'personal'
   */
  invoiceType?: InvoiceType
  /**
   * 发票抬头（为空时展示未填写态）
   * @default ''
   */
  title?: string
  /**
   * 税号（企业抬头）
   * @default ''
   */
  taxNo?: string
  /**
   * 未填写态文案
   * @default ''
   */
  emptyText?: string
  /**
   * 是否默认发票
   * @default false
   */
  isDefault?: boolean
  /**
   * 是否可点击（显示右侧箭头）
   * @default true
   */
  editable?: boolean
  /**
   * 是否禁用点击
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeInvoiceEmits = {
  onClick: []
}

export interface SeeInvoiceExpose {
  /** 是否未填写 */
  isEmpty: boolean
  /** 是否有效（已填写抬头，企业抬头还需税号） */
  isValid: boolean
}
