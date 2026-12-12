/**
 * 瀑布流项数据
 */
export interface WaterfallItem {
  /** 唯一标识 */
  id?: string | number
  /** 图片 URL */
  image?: string
  /** 标题 */
  title?: string
  /**
   * 高度（用于预分配 / shortest 分列，单位 rpx）
   */
  height?: number
  /** 自定义数据 */
  [key: string]: unknown
}

/**
 * 分列策略
 * - index: 按索引轮询（默认，稳定顺序）
 * - shortest: 按当前列累计高度放入最短列（更接近真实瀑布流）
 */
export type WaterfallDistribute = 'index' | 'shortest'

/**
 * SeeWaterfall 组件属性
 */
export interface SeeWaterfallProps {
  /**
   * 瀑布流数据
   */
  list?: WaterfallItem[]
  /**
   * 列数
   * @default 2
   */
  columns?: number
  /**
   * 列间距
   * @default '16rpx'
   */
  gap?: string
  /**
   * 是否显示加载更多
   * @default false
   */
  hasMore?: boolean
  /**
   * 分列策略
   * @default 'index'
   */
  distribute?: WaterfallDistribute
  /**
   * shortest 模式下，item 未提供 height 时的估算高度（rpx）
   * @default 200
   */
  estimateHeight?: number
}

/**
 * SeeWaterfall 组件事件
 */
export type SeeWaterfallEmits = {
  onLoadMore: []
  /** 点击项；index 为 list 全局下标 */
  onClick: [item: WaterfallItem, index: number]
}
