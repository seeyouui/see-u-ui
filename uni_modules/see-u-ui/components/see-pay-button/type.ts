/** SeePayButton 尺寸 */
export type PayButtonSize = 'small' | 'default' | 'large'

export interface SeePayButtonProps {
  /**
   * 应付金额（数字或金额字符串）
   * @default ''
   */
  amount?: string | number
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 小数位数
   * @default 2
   */
  decimals?: number
  /**
   * 按钮文案（空则用 i18n 默认「立即支付」）
   * @default ''
   */
  buttonText?: string
  /**
   * 左侧提示文案
   * @default ''
   */
  tipText?: string
  /**
   * 是否加载中
   * @default false
   */
  isLoading?: boolean
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 是否固定在底部（含安全区）
   * @default true
   */
  isFixed?: boolean
  /**
   * 尺寸
   * @default 'default'
   */
  size?: PayButtonSize
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeePayButtonEmits = {
  onSubmit: [amount: string]
}

export interface SeePayButtonExpose {
  /** 格式化后的金额展示文案（含货币） */
  displayAmount: string
}
