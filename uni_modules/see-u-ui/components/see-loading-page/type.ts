import type { LoadingIconType } from '../see-loading-icon/type'

/**
 * SeeLoadingPage 组件属性
 */
export interface SeeLoadingPageProps {
  /**
   * 是否正在加载
   * @default true
   */
  loading?: boolean
  /**
   * 加载提示文字（为空时回退到 i18n；配合 isShowMessage 可完全隐藏）
   * @default '加载中...'
   */
  message?: string
  /**
   * 是否显示加载提示文字
   * @default true
   */
  isShowMessage?: boolean
  /**
   * 加载图标类型
   * @default 'spinner'
   */
  iconType?: LoadingIconType
  /**
   * 加载图标大小
   * @default '80rpx'
   */
  iconSize?: string
  /**
   * 是否全屏显示
   * @default false
   */
  isFullscreen?: boolean
  /**
   * 背景色
   */
  background?: string
  /**
   * z-index
   * @default 999
   */
  zIndex?: number
}
