/** SeeGiftCard 状态 */
export type GiftCardStatus = 'available' | 'used' | 'expired'

/** SeeGiftCard 主题 */
export type GiftCardTheme = 'red' | 'blue' | 'dark'

export interface SeeGiftCardProps {
  /**
   * 礼品卡名称（空则使用内置文案）
   * @default ''
   */
  title?: string
  /**
   * 卡号
   * @default ''
   */
  cardNo?: string
  /**
   * 是否隐藏卡号中间部分（保留前 4 位与后 4 位）
   * @default true
   */
  isMasked?: boolean
  /**
   * 余额
   * @default 0
   */
  balance?: number
  /**
   * 面值（大于 0 时显示）
   * @default 0
   */
  faceValue?: number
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
   * 有效期说明
   * @default ''
   */
  expireText?: string
  /**
   * 状态
   * @default 'available'
   */
  status?: GiftCardStatus
  /**
   * 自定义状态文案（空则按 status 使用内置文案）
   * @default ''
   */
  statusText?: string
  /**
   * 是否显示使用按钮（仅可用状态显示）
   * @default true
   */
  isUsable?: boolean
  /**
   * 使用按钮文案（空则使用内置文案）
   * @default ''
   */
  useText?: string
  /**
   * 主题
   * @default 'red'
   */
  theme?: GiftCardTheme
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

export type SeeGiftCardEmits = {
  onClick: []
  onUse: []
}

export interface SeeGiftCardExpose {
  /** 展示用卡号（可能已隐藏中间部分） */
  displayCardNo: string
  /** 格式化后的余额（含货币符号） */
  formattedBalance: string
  /** 当前状态文案 */
  statusLabel: string
}
