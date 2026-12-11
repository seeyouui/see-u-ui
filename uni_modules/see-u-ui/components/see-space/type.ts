/**
 * SeeSpace 间距组件属性
 */
export type SpaceSize = 'small' | 'middle' | 'large' | string | number

export type SpaceDirection = 'horizontal' | 'vertical'

export type SpaceAlign = 'start' | 'end' | 'center' | 'baseline' | 'stretch'

export interface SeeSpaceProps {
  /**
   * 间距方向
   * @default 'horizontal'
   */
  direction?: SpaceDirection
  /**
   * 间距大小：预设 small / middle / large，或自定义 CSS 长度 / 数字（按 rpx）
   * @default 'middle'
   */
  size?: SpaceSize
  /**
   * 交叉轴对齐
   * @default 'center'
   */
  align?: SpaceAlign
  /**
   * 是否自动换行（仅 horizontal）
   * @default false
   */
  wrap?: boolean
  /**
   * 是否让子项在主轴上拉伸填满（设置 flex: 1）
   * @default false
   */
  fill?: boolean
  /**
   * 自定义根节点 class
   */
  customClass?: string
}
