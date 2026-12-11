/**
 * SeeProductCard 商品卡片
 */
export interface SeeProductCardProps {
  /**
   * 标题
   * @default ''
   */
  title?: string
  /**
   * 描述
   * @default ''
   */
  desc?: string
  /**
   * 缩略图
   * @default ''
   */
  thumb?: string
  /**
   * 价格
   * @default ''
   */
  price?: string | number
  /**
   * 划线原价
   * @default ''
   */
  originPrice?: string | number
  /**
   * 数量文案（如 'x2'）或数字
   * @default ''
   */
  num?: string | number
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 标签列表（简单字符串）
   * @default []
   */
  tags?: string[]
  /**
   * 缩略图是否懒加载
   * @default true
   */
  isLazyLoad?: boolean
  /**
   * 缩略图圆角
   * @default '12rpx'
   */
  thumbRadius?: string
  /**
   * 是否可点击整卡
   * @default true
   */
  isClickable?: boolean
}

export type SeeProductCardEmits = {
  onClick: []
  onClickThumb: []
}
