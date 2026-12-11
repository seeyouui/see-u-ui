/**
 * SeeDrag 拖拽容器
 */

export type DragDirection = 'x' | 'y' | 'both' | 'lock'

export interface DragBoundary {
  /** 距屏幕顶最小间距（px） */
  top?: number
  /** 距屏幕左最小间距（px） */
  left?: number
  /** 距屏幕右最小间距（px） */
  right?: number
  /** 距屏幕底最小间距（px） */
  bottom?: number
}

export interface DragOffset {
  /** 距左边距离（px） */
  x: number
  /** 距顶部距离（px） */
  y: number
}

export interface SeeDragProps {
  /**
   * 拖拽轴向；lock 表示不可拖拽
   * @default 'both'
   */
  direction?: DragDirection
  /**
   * 松手后是否吸边（水平）
   * @default false
   */
  isAttract?: boolean
  /**
   * 拖拽边界（相对屏幕边缘的内边距，px）
   * @default { top: 0, left: 0, right: 0, bottom: 0 }
   */
  boundary?: DragBoundary
  /**
   * 受控偏移（可用 v-model:offset）
   */
  offset?: DragOffset
  /**
   * 初始距左（px）；未传 offset 时生效
   * @default 24
   */
  left?: number
  /**
   * 初始距顶（px）；未传 offset 时生效
   * @default 120
   */
  top?: number
  /**
   * 元素宽度（用于边界计算；不传则用测量或默认 48）
   */
  width?: number
  /**
   * 元素高度（用于边界计算；不传则用测量或默认 48）
   */
  height?: number
  /**
   * 层级
   * @default 90
   */
  zIndex?: number
  /**
   * 是否禁用拖拽与点击
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default '可拖拽区域'
   */
  ariaLabel?: string
}

export type SeeDragEmits = {
  'update:offset': [offset: DragOffset]
  /** 拖拽开始 */
  onDragStart: [offset: DragOffset]
  /** 拖拽中 */
  onDrag: [offset: DragOffset]
  /** 拖拽结束（含吸边后位置） */
  onDragEnd: [offset: DragOffset]
  /** 点击（拖拽移动后不触发） */
  onClick: []
}
