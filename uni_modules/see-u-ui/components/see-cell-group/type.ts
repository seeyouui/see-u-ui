/**
 * SeeCellGroup 单元格分组
 */
export interface SeeCellGroupProps {
  /**
   * 分组标题
   * @default ''
   */
  title?: string
  /**
   * 是否展示为圆角卡片（左右留白）
   * @default false
   */
  isInset?: boolean
  /**
   * 是否显示外边框（非 inset 时为顶/底 hairline；inset 时为描边）
   * @default true
   */
  border?: boolean
  /**
   * 无障碍标签（未设 title 时建议传入）
   * @default ''
   */
  ariaLabel?: string
}
