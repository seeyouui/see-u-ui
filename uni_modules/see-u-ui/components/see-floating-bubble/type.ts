/**
 * SeeFloatingBubble 浮动气泡
 */
export type FloatingBubbleAxis = 'both' | 'x' | 'y' | 'lock'

/** 吸边轴向：空字符串表示不吸边 */
export type FloatingBubbleMagnetic = '' | 'x' | 'y'

export interface FloatingBubbleOffset {
  /** 距左边距离（px） */
  x: number
  /** 距顶部距离（px） */
  y: number
}

export interface FloatingBubbleGap {
  x: number
  y: number
}

export interface SeeFloatingBubbleProps {
  /**
   * 气泡偏移（可用 v-model:offset 双向绑定）
   */
  offset?: FloatingBubbleOffset
  /**
   * 拖拽轴向；lock 表示不可拖拽
   * @default 'both'
   */
  axis?: FloatingBubbleAxis
  /**
   * 松手后吸边轴向；空字符串不吸边；true 等价于 'x'
   * @default 'x'
   */
  magnetic?: FloatingBubbleMagnetic | boolean
  /**
   * 与屏幕边缘的最小间距（px）；可分别设置 x/y
   * @default 24
   */
  gap?: number | FloatingBubbleGap
  /**
   * 图标（Unicode / emoji / 文字）；有默认插槽时可不传
   * @default '💬'
   */
  icon?: string
  /**
   * 气泡直径（rpx）
   * @default 96
   */
  size?: number
  /**
   * 层级
   * @default 999
   */
  zIndex?: number
  /**
   * 背景色
   * @default 'var(--see-primary, #3c9cff)'
   */
  bgColor?: string
  /**
   * 前景色（图标/文字）
   * @default 'var(--see-dark-text, #fff)'
   */
  color?: string
  /**
   * 是否禁用（不可点击、不可拖拽）
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
  /**
   * 初始距右（px）；未传 offset 时生效
   * @default 24
   */
  right?: number
  /**
   * 初始距底（px）；未传 offset 时生效
   * @default 24
   */
  bottom?: number
  /**
   * 初始距左（px）；与 right 互斥，优先 left
   */
  left?: number
  /**
   * 初始距顶（px）；与 bottom 互斥，优先 top
   */
  top?: number
}

export type SeeFloatingBubbleEmits = {
  /** 点击（拖拽移动后不会触发） */
  onClick: []
  /** 偏移变化（拖拽中与结束后都会触发） */
  'update:offset': [offset: FloatingBubbleOffset]
  /** 拖拽结束（含吸边后的最终位置） */
  onOffsetChange: [offset: FloatingBubbleOffset]
}
