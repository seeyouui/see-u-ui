/**
 * SeeFloatingPanel 浮动面板
 */
export interface SeeFloatingPanelProps {
  /**
   * 当前面板高度（px），支持 v-model:height
   * @default 0（挂载后落到首个锚点）
   */
  height?: number
  /**
   * 锚点高度列表（px），从小到大
   * @default [100, windowHeight * 0.6]
   */
  anchors?: number[]
  /**
   * 过渡时长（秒）
   * @default 0.3
   */
  duration?: number
  /**
   * 内容区是否可拖拽
   * @default true
   */
  isContentDraggable?: boolean
  /**
   * 非拖拽时是否锁定背景滚动
   * @default false
   */
  isLockScroll?: boolean
  /**
   * 是否开启底部安全区
   * @default true
   */
  isSafeArea?: boolean
  /**
   * 层级
   * @default 999
   */
  zIndex?: number
  /**
   * 自定义根节点 class
   */
  customClass?: string
  /** 根节点无障碍标签 */
  ariaLabel?: string
  /** 拖动手柄无障碍标签 */
  ariaHeaderLabel?: string
}

export type SeeFloatingPanelEmits = {
  /** 高度同步（v-model:height） */
  'update:height': [height: number]
  /** 拖拽结束且高度变化 */
  onHeightChange: [payload: { height: number }]
}

export type SeeFloatingPanelExpose = {
  /** 跳到指定锚点索引或高度 */
  snapTo: (anchorOrIndex: number) => void
}
