/**
 * SeeLazyload 懒加载
 */

export interface SeeLazyloadProps {
  /**
   * 是否禁用懒加载（true 时立即渲染默认插槽）
   * @default false
   */
  disabled?: boolean
  /**
   * 预加载边距（px），传入 relativeToViewport 的四边 margin
   * @default 0
   */
  offset?: number | string
  /**
   * 占位高度，未加载时可减少布局抖动（数字按 px）
   * @default ''
   */
  height?: number | string
  /**
   * 离开视口后是否卸载已加载内容
   * @default false
   */
  unload?: boolean
  /**
   * 自定义根节点 class
   * @default ''
   */
  customClass?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeLazyloadEmits = {
  /** 首次（或再次）进入视口并渲染内容 */
  onLoad: []
  /** unload 模式下离开视口并卸载内容 */
  onUnload: []
}

export type SeeLazyloadExpose = {
  /** 重新检测可见性 */
  check: () => void
  /** 强制渲染内容 */
  show: () => void
}
