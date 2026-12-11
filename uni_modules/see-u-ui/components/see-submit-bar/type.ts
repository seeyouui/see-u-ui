/**
 * SeeSubmitBar 提交订单栏
 */
export type SubmitBarButtonType = 'primary' | 'success' | 'warning' | 'error' | 'info'

export interface SeeSubmitBarProps {
  /**
   * 金额（分或元，取决于 decimalLength；默认按元）
   * @default 0
   */
  price?: number
  /**
   * 金额小数位数
   * @default 2
   */
  decimalLength?: number
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 价格左侧文案
   * @default '合计：'
   */
  label?: string
  /**
   * 价格右侧文案
   * @default ''
   */
  suffixLabel?: string
  /**
   * 按钮文字
   * @default '提交订单'
   */
  buttonText?: string
  /**
   * 按钮类型
   * @default 'primary'
   */
  buttonType?: SubmitBarButtonType
  /**
   * 按钮是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 按钮是否加载中
   * @default false
   */
  isLoading?: boolean
  /**
   * 顶部提示文案
   * @default ''
   */
  tip?: string
  /**
   * 是否显示顶部安全区占位（固定底部时）
   * @default true
   */
  isSafeArea?: boolean
  /**
   * 是否固定在底部
   * @default true
   */
  isFixed?: boolean
  /**
   * 层级
   * @default 100
   */
  zIndex?: number
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeSubmitBarEmits = {
  /** 点击提交按钮 */
  onSubmit: []
}
