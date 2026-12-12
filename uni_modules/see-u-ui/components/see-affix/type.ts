/**
 * SeeAffix 固钉
 */
export interface SeeAffixProps {
  /**
   * 吸顶时距离顶部的距离（单位 px）；与 offsetBottom 互斥，优先 offsetBottom
   * @default 0
   */
  offsetTop?: number
  /**
   * 吸底时距离底部的距离（单位 px）。传入后（含 0）进入吸底模式
   */
  offsetBottom?: number
  /**
   * z-index
   * @default 99
   */
  zIndex?: number
  /**
   * 是否开启固钉
   * @default true
   */
  isEnabled?: boolean
  /**
   * 容器选择器（页面内节点）。固钉内容不会滚出该容器边界
   */
  container?: string
  /**
   * 受控滚动位置（px）。在 scroll-view 内使用时传入 @scroll 的 scrollTop，或调用 check()
   */
  scrollTop?: number
}

export type SeeAffixEmits = {
  /** 滚动时触发 */
  onScroll: [data: { isFixed: boolean; scrollTop: number }]
  /** 固钉状态变化 */
  onChange: [isFixed: boolean]
}

export interface SeeAffixExpose {
  /** 手动触发固钉检测（scroll-view @scroll 时调用） */
  check: (scrollTop?: number) => void
}
