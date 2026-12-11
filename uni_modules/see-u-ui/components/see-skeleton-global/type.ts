/**
 * SeeSkeletonGlobal 组件属性
 */
export interface SeeSkeletonGlobalProps {
  /**
   * 骨架屏行数
   * @default 5
   */
  rows?: number
  /**
   * 是否启用骨架动画
   * @default true
   */
  animate?: boolean
  /**
   * 骨架背景色，未设置时使用主题变量 --see-info（自动适配暗色模式）
   * @default ''
   */
  bgColor?: string
  /**
   * 动画高亮色，未设置时使用主题变量 --see-bg-color（自动适配暗色模式）
   * @default ''
   */
  highlightColor?: string
}
