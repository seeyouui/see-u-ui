/** SeeBankCard 卡类型 */
export type BankCardType = 'debit' | 'credit' | 'savings' | ''

/**
 * SeeBankCard Props
 */
export interface SeeBankCardProps {
  /**
   * 银行名称
   * @default ''
   */
  bankName?: string
  /**
   * 卡号（数字，可含空格；展示时自动分组）
   * @default ''
   */
  cardNumber?: string
  /**
   * 卡类型：借记卡 / 信用卡 / 储蓄卡
   * @default ''
   */
  cardType?: BankCardType
  /**
   * 持卡人姓名
   * @default ''
   */
  holderName?: string
  /**
   * 是否掩码中间卡号（保留前 4 后 4）
   * @default true
   */
  isMasked?: boolean
  /**
   * 是否选中（支付方式列表）
   * @default false
   */
  isSelected?: boolean
  /**
   * 是否禁用点击
   * @default false
   */
  isDisabled?: boolean
  /**
   * 卡片背景（CSS 颜色或渐变）
   * @default ''
   */
  background?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

/**
 * SeeBankCard Events
 */
export type SeeBankCardEmits = {
  onClick: []
}

/**
 * SeeBankCard Expose
 */
export interface SeeBankCardExpose {
  /** 当前展示用卡号文案（已分组 / 掩码） */
  displayNumber: string
}
