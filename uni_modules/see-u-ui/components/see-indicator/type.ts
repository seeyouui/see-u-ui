/**
 * SeeIndicator 指示器
 */
export type IndicatorType = 'dots' | 'line' | 'number'

export type IndicatorDirection = 'horizontal' | 'vertical'

export interface SeeIndicatorProps {
  /**
   * 指示点总数
   * @default 0
   */
  count?: number
  /**
   * 当前激活下标（从 0 开始，v-model）
   * @default 0
   */
  modelValue?: number
  /**
   * 样式：圆点 / 短线 / 数字
   * @default 'dots'
   */
  type?: IndicatorType
  /**
   * 排列方向
   * @default 'horizontal'
   */
  direction?: IndicatorDirection
  /**
   * 是否可点击切换
   * @default false
   */
  isClickable?: boolean
  /**
   * 激活色
   * @default 'var(--see-primary)'
   */
  activeColor?: string
  /**
   * 未激活色
   * @default 'var(--see-border-color)'
   */
  inactiveColor?: string
  /**
   * 点/线尺寸
   * @default '16rpx'
   */
  size?: string
  /**
   * 间距
   * @default '12rpx'
   */
  gap?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeIndicatorEmits = {
  'update:modelValue': [index: number]
  /** 当前项变化 */
  onChange: [index: number]
  /** 点击某一项 */
  onClick: [index: number]
}
