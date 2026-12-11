/**
 * SeeTimeline 时间轴
 */

export type TimelineItemPosition = 'left' | 'right'

export interface TimelineItem {
  /**
   * 标题
   */
  title?: string
  /**
   * 内容/描述
   */
  content?: string
  /**
   * 时间文案（如 2026-12-12 10:00）
   */
  time?: string
  /**
   * 节点颜色
   */
  color?: string
  /**
   * 自定义节点图标字符（空则圆点）
   */
  icon?: string
  /**
   * 是否空心节点
   */
  isHollow?: boolean
}

export interface SeeTimelineProps {
  /**
   * 时间轴数据
   * @default []
   */
  items?: TimelineItem[]
  /**
   * 方向（目前垂直为主，保留扩展）
   * @default 'vertical'
   */
  direction?: 'vertical'
  /**
   * 节点默认色
   * @default 'var(--see-primary, #3c9cff)'
   */
  activeColor?: string
  /**
   * 轴线颜色
   * @default 'var(--see-border-color, #ebedf0)'
   */
  lineColor?: string
  /**
   * 是否倒序展示（最新在上）
   * @default false
   */
  isReverse?: boolean
  /**
   * 无障碍标签
   * @default '时间轴'
   */
  ariaLabel?: string
}

export type SeeTimelineEmits = {
  /** 点击某一项 */
  onClick: [item: TimelineItem, index: number]
}
