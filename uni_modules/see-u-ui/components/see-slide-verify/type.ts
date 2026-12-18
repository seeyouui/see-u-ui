/**
 * SeeSlideVerify Props
 */
export interface SeeSlideVerifyProps {
  /**
   * 是否已通过验证（v-model）
   * @default false
   */
  modelValue?: boolean
  /**
   * 默认提示文案
   * @default ''
   */
  text?: string
  /**
   * 验证通过后的提示文案
   * @default ''
   */
  successText?: string
  /**
   * 轨道高度（px）
   * @default 44
   */
  height?: number
  /**
   * 滑块宽度（px）
   * @default 48
   */
  sliderWidth?: number
  /**
   * 轨道回退宽度（px），当环境无法测量 DOM 宽度时生效
   * @default 300
   */
  trackWidth?: number
  /**
   * 圆角大小（px）
   * @default 8
   */
  radius?: number
  /**
   * 触发通过的滑动比例阈值（0-1）
   * @default 0.95
   */
  threshold?: number
  /**
   * 轨道背景色
   * @default ''
   */
  trackBg?: string
  /**
   * 滑动进度背景色
   * @default ''
   */
  activeBg?: string
  /**
   * 验证成功后的进度背景色
   * @default ''
   */
  successBg?: string
  /**
   * 滑块背景色
   * @default ''
   */
  sliderBg?: string
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

/**
 * SeeSlideVerify Events
 */
export type SeeSlideVerifyEmits = {
  /** v-model 更新 */
  'update:modelValue': [verified: boolean]
  /** 验证通过，返回本次滑动耗时（ms） */
  onSuccess: [duration: number]
  /** 未滑到终点松手触发 */
  onFail: []
  /** 重置验证状态时触发 */
  onReset: []
  /** 开始拖动时触发 */
  onStart: []
}

/**
 * SeeSlideVerify Expose
 */
export interface SeeSlideVerifyExpose {
  /** 重置为未验证状态 */
  reset: () => void
}
