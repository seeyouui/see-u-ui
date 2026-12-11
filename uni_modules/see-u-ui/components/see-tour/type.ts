/**
 * SeeTour 漫游式引导
 */
export type TourPlacement = 'auto' | 'top' | 'bottom' | 'left' | 'right'

/** 目标元素找不到时的策略 */
export type TourMissingStrategy = 'center' | 'skip' | 'finish' | 'wait'

export interface TourStep {
  /** 高亮目标选择器，如 #step1 或 .foo */
  element?: string
  /** 步骤说明文案 */
  content?: string
  /** 覆盖全局 padding */
  padding?: number
  /** 覆盖面板与高亮间距 */
  offset?: number
  /** 提示位置 */
  placement?: TourPlacement
  /** 覆盖全局缺失策略 */
  missingStrategy?: TourMissingStrategy
  /** 覆盖是否滚动到可见区域 */
  isScrollIntoView?: boolean
}

export interface SeeTourProps {
  /** 是否显示，支持 v-model */
  modelValue?: boolean
  /** 步骤列表 */
  steps?: TourStep[]
  /** 当前步骤索引，支持 v-model:current */
  current?: number
  /** 是否显示遮罩 */
  isMask?: boolean
  /** 遮罩颜色（用于高亮镂空阴影） */
  maskColor?: string
  /** 面板与高亮间距 */
  offset?: number
  /** 高亮区内边距 */
  padding?: number
  /** 高亮圆角 */
  borderRadius?: number
  /** 上一步文案 */
  prevText?: string
  /** 下一步文案 */
  nextText?: string
  /** 跳过文案 */
  skipText?: string
  /** 完成文案 */
  finishText?: string
  /** 点击遮罩是否进入下一步 */
  isClickMaskNext?: boolean
  /** 是否显示操作按钮 */
  isShowButtons?: boolean
  /** 层级 */
  zIndex?: number
  /** 自定义 class */
  customClass?: string
  /**
   * 目标不在视口内时是否自动滚动到可见区域
   * @default true
   */
  isScrollIntoView?: boolean
  /**
   * 滚动动画时长（ms），传给 uni.pageScrollTo
   * @default 280
   */
  scrollDuration?: number
  /**
   * 找不到目标元素时的策略：
   * - center：面板居中，无高亮（默认）
   * - skip：自动跳到下一步
   * - finish：结束引导
   * - wait：停留当前步，仅展示文案、无高亮
   * @default 'center'
   */
  missingStrategy?: TourMissingStrategy
  /** 根节点无障碍标签 */
  ariaLabel?: string
  /** 操作按钮组无障碍标签 */
  ariaActionsLabel?: string
}

export type SeeTourEmits = {
  'update:modelValue': [show: boolean]
  'update:current': [current: number]
  onChange: [payload: { current: number }]
  onPrev: [payload: { current: number; total: number }]
  onNext: [payload: { current: number; total: number }]
  onFinish: [payload: { current: number; total: number }]
  onSkip: [payload: { current: number; total: number }]
  /** 目标元素未找到 */
  onMissing: [payload: { current: number; element?: string; strategy: TourMissingStrategy }]
}

export type SeeTourExpose = {
  next: () => void
  prev: () => void
  finish: () => void
  skip: () => void
  /** 重新测量当前目标（滚动/布局变化后可调用） */
  refresh: () => void
}
