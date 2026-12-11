/**
 * SeeBreadcrumb 面包屑
 */

export type BreadcrumbSize = 'small' | 'default' | 'large'

export interface BreadcrumbItem {
  /** 显示文案 */
  text: string
  /** 站内路径（优先于 href），走 uni.navigateTo / redirectTo */
  to?: string
  /** 外链或可复制链接 */
  href?: string
  /** 是否禁用点击 */
  disabled?: boolean
  /** 该项使用 redirectTo 替代 navigateTo */
  replace?: boolean
}

export interface SeeBreadcrumbProps {
  /**
   * 面包屑项
   * @default []
   */
  items?: BreadcrumbItem[]
  /**
   * 分隔符
   * @default '/'
   */
  separator?: string
  /**
   * 超过该数量时中间折叠为省略号（0 表示不折叠）
   * @default 0
   */
  maxCount?: number
  /**
   * 尺寸
   * @default 'default'
   */
  size?: BreadcrumbSize
  /**
   * 全局使用 redirectTo
   * @default false
   */
  isReplace?: boolean
  /**
   * 无障碍标签
   * @default '面包屑导航'
   */
  ariaLabel?: string
}

export type SeeBreadcrumbEmits = {
  /** 点击某一项（最后一项默认不可点除非提供 to/href） */
  onClick: [payload: { item: BreadcrumbItem; index: number }]
}
