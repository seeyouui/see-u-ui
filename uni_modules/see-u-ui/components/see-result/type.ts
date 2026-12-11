/**
 * SeeResult 结果页
 */
export type ResultStatus = 'success' | 'error' | 'info' | 'warning' | 'waiting'

export interface SeeResultProps {
  /**
   * 结果状态
   * @default 'info'
   */
  status?: ResultStatus
  /**
   * 标题
   * @default ''
   */
  title?: string
  /**
   * 描述
   * @default ''
   */
  description?: string
  /**
   * 自定义图标（emoji / 字符）；空则用状态预设
   * @default ''
   */
  icon?: string
  /**
   * 自定义图片 URL（优先于 icon）
   * @default ''
   */
  image?: string
  /**
   * 图标/图片区域尺寸
   * @default '200rpx'
   */
  iconSize?: string
  /**
   * 主按钮文案（空则不显示）
   * @default ''
   */
  primaryText?: string
  /**
   * 次按钮文案（空则不显示）
   * @default ''
   */
  secondaryText?: string
  /**
   * 无障碍标签（默认用 title）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeResultEmits = {
  /** 主按钮点击 */
  onPrimary: []
  /** 次按钮点击 */
  onSecondary: []
}
