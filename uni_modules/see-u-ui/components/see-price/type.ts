/**
 * SeePrice 价格
 */

export type PriceSize = 'mini' | 'small' | 'default' | 'large'
export type CurrencyPosition = 'before' | 'after'

export interface SeePriceProps {
  /**
   * 价格（数字或数字字符串）
   * @default 0
   */
  price?: number | string
  /**
   * 划线原价；空则不展示
   * @default ''
   */
  originPrice?: number | string
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 货币符号位置
   * @default 'before'
   */
  currencyPosition?: CurrencyPosition
  /**
   * 小数位数（负数表示不强制补齐，按原值展示小数）
   * @default 2
   */
  decimals?: number
  /**
   * 是否千分位分隔
   * @default true
   */
  isThousands?: boolean
  /**
   * 千分位分隔符
   * @default ','
   */
  thousandsSeparator?: string
  /**
   * 小数点字符
   * @default '.'
   */
  decimalSeparator?: string
  /**
   * 尺寸
   * @default 'default'
   */
  size?: PriceSize
  /**
   * 现价颜色
   * @default 'var(--see-error, #f56c6c)'
   */
  color?: string
  /**
   * 原价颜色
   * @default 'var(--see-tips-color, #909399)'
   */
  originColor?: string
  /**
   * 现价是否加粗
   * @default true
   */
  isBold?: boolean
  /**
   * 是否缩小货币符号与小数部分
   * @default true
   */
  isSplit?: boolean
  /**
   * 无障碍标签（空则自动生成）
   * @default ''
   */
  ariaLabel?: string
}

export type SeePriceEmits = {
  /** 点击价格区域 */
  onClick: [payload: { price: number; originPrice: number | null }]
}
