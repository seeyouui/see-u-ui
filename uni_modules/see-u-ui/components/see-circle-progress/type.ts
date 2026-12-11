export type SeeCircleProgressStatus = 'normal' | 'success' | 'warning' | 'error'

export interface SeeCircleProgressProps {
  /**
   * 当前进度值（相对 max）
   * @default 0
   */
  percentage?: number
  /**
   * 最大值
   * @default 100
   */
  max?: number
  /**
   * 圆环直径
   * @default '160rpx'
   */
  size?: string
  /**
   * 环宽
   * @default '12rpx'
   */
  strokeWidth?: string
  /**
   * 轨道颜色
   * @default 'var(--see-fill-color-light, #f2f3f5)'
   */
  trackColor?: string
  /**
   * 进度颜色（覆盖 status）
   */
  activeColor?: string
  /**
   * 状态色
   * @default 'normal'
   */
  status?: SeeCircleProgressStatus
  /**
   * 是否显示中心文字
   * @default true
   */
  showText?: boolean
  /**
   * 文案格式化
   */
  format?: (percentage: number) => string
  /**
   * 是否顺时针
   * @default true
   */
  clockwise?: boolean
  /**
   * 是否使用禁用色
   * @default false
   */
  inactive?: boolean
  /**
   * 动画时长（ms）
   * @default 300
   */
  duration?: number
}
