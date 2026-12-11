/**
 * SeeSticky 组件属性
 */
export interface SeeStickyProps {
  /**
   * 吸顶时距离顶部的距离（单位 px）
   * @default 0
   */
  offsetTop?: number
  /**
   * z-index
   * @default 99
   */
  zIndex?: number
  /**
   * 是否开启吸顶
   * @default true
   */
  isEnabled?: boolean
  /**
   * 容器选择器（页面内节点）。吸顶内容不会滚出该容器底部，适合卡片/分区内吸顶。
   * 注意：选择器需能被页面级 SelectorQuery 命中（勿加组件作用域限制）。
   */
  container?: string
  /**
   * 受控滚动位置（px）。在 scroll-view 内使用时，把 @scroll 的 scrollTop 传进来，或调用 check()。
   * 小程序/App 页面滚动仍自动走 onPageScroll；scroll-view 不会触发页面滚动，必须联动本属性或 check()。
   */
  scrollTop?: number
}

/**
 * SeeSticky 组件事件
 */
export type SeeStickyEmits = {
  onScroll: [data: { isFixed: boolean; scrollTop: number }]
}

export interface SeeStickyExpose {
  /** 手动触发吸顶检测（scroll-view @scroll 时调用） */
  check: (scrollTop?: number) => void
}
