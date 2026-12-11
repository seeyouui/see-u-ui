/**
 * SeeGoodsAction 商品导航
 */
export type GoodsActionButtonType = 'primary' | 'success' | 'warning' | 'error' | 'info'

export interface SeeGoodsActionProps {
  /**
   * 是否固定在底部
   * @default true
   */
  isFixed?: boolean
  /**
   * 是否开启底部安全区适配
   * @default true
   */
  isSafeArea?: boolean
  /**
   * 层级
   * @default 100
   */
  zIndex?: number
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export interface SeeGoodsActionIconProps {
  /**
   * 图标（emoji / 字符）
   * @default ''
   */
  icon?: string
  /**
   * 文字
   * @default ''
   */
  text?: string
  /**
   * 图标颜色
   * @default ''
   */
  color?: string
  /**
   * 徽标内容
   * @default ''
   */
  badge?: string | number
  /**
   * 是否显示红点
   * @default false
   */
  isDot?: boolean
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

export type SeeGoodsActionIconEmits = {
  /** 点击图标 */
  onClick: []
}

export interface SeeGoodsActionButtonProps {
  /**
   * 按钮文字
   * @default ''
   */
  text?: string
  /**
   * 按钮类型
   * @default 'primary'
   */
  type?: GoodsActionButtonType
  /**
   * 自定义颜色（覆盖 type）
   * @default ''
   */
  color?: string
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 是否加载中
   * @default false
   */
  isLoading?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeGoodsActionButtonEmits = {
  /** 点击按钮 */
  onClick: []
}
