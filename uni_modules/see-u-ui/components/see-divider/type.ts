/**
 * SeeDivider 分割线（可含文案，区别于纯线条 SeeLine）
 */
export type DividerContentPosition = 'left' | 'center' | 'right'

export interface SeeDividerProps {
  /**
   * 是否虚线
   * @default false
   */
  isDashed?: boolean
  /**
   * 是否细线（0.5px hairline）
   * @default true
   */
  isHairline?: boolean
  /**
   * 是否垂直分割线（垂直时不渲染文案）
   * @default false
   */
  isVertical?: boolean
  /**
   * 文案位置（仅水平且有默认插槽/content 时生效）
   * @default 'center'
   */
  contentPosition?: DividerContentPosition
  /**
   * 文案（也可用默认插槽）
   * @default ''
   */
  content?: string
  /**
   * 线条颜色
   * @default 'var(--see-border-four-color)'
   */
  lineColor?: string
  /**
   * 文案颜色
   * @default 'var(--see-tips-color)'
   */
  textColor?: string
  /**
   * 文案字号
   * @default '26rpx'
   */
  fontSize?: string
  /**
   * 左右边距（水平）
   * @default '0'
   */
  margin?: string
  /**
   * 垂直高度（仅 isVertical）
   * @default '32rpx'
   */
  verticalHeight?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}
