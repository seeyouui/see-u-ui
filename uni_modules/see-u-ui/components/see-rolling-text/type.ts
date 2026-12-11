/**
 * SeeRollingText 翻滚文本
 */
export type RollingTextDirection = 'up' | 'down'
export type RollingTextStopOrder = 'ltr' | 'rtl'

export interface SeeRollingTextProps {
  /**
   * 目标文案（数字或字符串，按字符翻滚）
   * @default ''
   */
  text?: string | number
  /**
   * 起始文案（长度不足时左侧补齐）
   * @default ''
   */
  startText?: string | number
  /**
   * 翻滚总时长（毫秒）
   * @default 1000
   */
  duration?: number
  /**
   * 翻滚方向
   * @default 'up'
   */
  direction?: RollingTextDirection
  /**
   * 各列停止顺序
   * @default 'ltr'
   */
  stopOrder?: RollingTextStopOrder
  /**
   * 单列高度（rpx）
   * @default 40
   */
  height?: number
  /**
   * 自动开始
   * @default true
   */
  autoStart?: boolean
  /**
   * 文字颜色
   * @default ''
   */
  color?: string
  /**
   * 字号（rpx）
   * @default 40
   */
  fontSize?: number
  /**
   * 字重
   * @default 600
   */
  fontWeight?: number | string
}

export type SeeRollingTextEmits = {
  /** 动画结束 */
  onFinish: []
}
