/**
 * SeeLoadMore 加载更多
 */
import type { LoadingIconType } from '../see-loading-icon/type'

export type LoadMoreStatus = 'more' | 'loading' | 'finished' | 'error'

export interface SeeLoadMoreProps {
  /**
   * 当前状态：more 点击加载 / loading 加载中 / finished 没有更多 / error 失败可重试
   * @default 'more'
   */
  status?: LoadMoreStatus
  /**
   * 「加载更多」文案（空则走 i18n）
   * @default ''
   */
  moreText?: string
  /**
   * 「加载中」文案（空则走 i18n）
   * @default ''
   */
  loadingText?: string
  /**
   * 「没有更多」文案（空则走 i18n）
   * @default ''
   */
  finishedText?: string
  /**
   * 「加载失败」文案（空则走 i18n）
   * @default ''
   */
  errorText?: string
  /**
   * 文字颜色
   * @default 'var(--see-tips-color, #909399)'
   */
  color?: string
  /**
   * 字号
   * @default '24rpx'
   */
  fontSize?: string
  /**
   * 加载图标尺寸
   * @default '32rpx'
   */
  iconSize?: string
  /**
   * 加载图标类型
   * @default 'spinner'
   */
  loadingIconType?: LoadingIconType
  /**
   * 加载中是否显示图标
   * @default true
   */
  isShowIcon?: boolean
  /**
   * 完成态是否显示点状装饰
   * @default false
   */
  isDot?: boolean
  /**
   * 是否显示左右分割线
   * @default false
   */
  isLine?: boolean
  /**
   * 内容区高度
   * @default '80rpx'
   */
  height?: string
  /**
   * 上边距
   * @default '0'
   */
  marginTop?: string
  /**
   * 下边距
   * @default '0'
   */
  marginBottom?: string
  /**
   * more / error 态是否可点击触发加载
   * @default true
   */
  isClickable?: boolean
  /**
   * 无障碍标签（空则按状态自动生成）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeLoadMoreEmits = {
  /** 点击「加载更多」或「失败重试」时触发 */
  onLoad: []
  /** 任意点击（含不可点击态） */
  onClick: [status: LoadMoreStatus]
}
