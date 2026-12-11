/**
 * SeePullRefresh 下拉刷新
 */
export type PullRefreshStatus = 'normal' | 'pulling' | 'loosing' | 'loading' | 'success'

export interface SeePullRefreshProps {
  /**
   * 是否处于刷新中（支持 v-model:refreshing）
   * @default false
   */
  refreshing?: boolean
  /**
   * 是否禁用下拉刷新
   * @default false
   */
  isDisabled?: boolean
  /**
   * 下拉过程提示文案
   * @default '下拉即可刷新'
   */
  pullingText?: string
  /**
   * 释放即可刷新文案
   * @default '释放即可刷新'
   */
  loosingText?: string
  /**
   * 加载中文案
   * @default '加载中...'
   */
  loadingText?: string
  /**
   * 刷新成功文案（空则跳过成功态）
   * @default ''
   */
  successText?: string
  /**
   * 成功提示展示时长（ms）
   * @default 500
   */
  successDuration?: number
  /**
   * 触发刷新的下拉距离（px）
   * @default 50
   */
  pullDistance?: number
  /**
   * 头部内容区高度（px）
   * @default 50
   */
  headHeight?: number
  /**
   * 下拉阻尼系数（0-1，越小越难拉）
   * @default 0.5
   */
  damping?: number
  /**
   * 外部滚动位置（px）。大于 0 时禁止下拉；不传则 H5 读窗口滚动，小程序默认视为顶部
   */
  scrollTop?: number
}

export type SeePullRefreshEmits = {
  'onUpdate:refreshing': [value: boolean]
  /** 触发刷新 */
  onRefresh: []
  /** 状态变化 */
  onChange: [payload: { status: PullRefreshStatus; distance: number }]
}

export type SeePullRefreshExpose = {
  /** 结束刷新；传 true 时若配置了 successText 会先展示成功态 */
  finish: (showSuccess?: boolean) => void
}
