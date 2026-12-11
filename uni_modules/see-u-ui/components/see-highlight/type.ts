/**
 * SeeHighlight 文本高亮
 */
export interface SeeHighlightProps {
  /**
   * 源文本
   * @default ''
   */
  sourceString?: string
  /**
   * 需要高亮的关键词（字符串或数组）
   * @default ''
   */
  keywords?: string | string[]
  /**
   * 是否区分大小写
   * @default false
   */
  isCaseSensitive?: boolean
  /**
   * 是否自动转义正则特殊字符
   * @default true
   */
  isAutoEscape?: boolean
  /**
   * 高亮片段颜色
   * @default 'var(--see-highlight-mark-color, var(--see-primary, #3c9cff))'
   */
  color?: string
  /**
   * 高亮片段背景色
   * @default 'transparent'
   */
  bgColor?: string
  /**
   * 未高亮文本颜色（空则继承）
   * @default ''
   */
  textColor?: string
  /**
   * 自定义高亮 class
   * @default ''
   */
  highlightClass?: string
  /**
   * 自定义未高亮 class
   * @default ''
   */
  unhighlightClass?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeHighlightEmits = {
  /** 点击某个高亮片段 */
  onClickHighlight: [payload: { text: string; index: number }]
}

export interface HighlightSegment {
  text: string
  isHighlight: boolean
  index: number
}
