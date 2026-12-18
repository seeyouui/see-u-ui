/** SeeOrderCard 订单状态 */
export type OrderCardStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled'

/** 订单商品行 */
export interface OrderCardItem {
  /** 商品标题 */
  title: string
  /** 规格描述 */
  desc?: string
  /** 商品图片 */
  thumb?: string
  /** 单价 */
  price?: number | string
  /** 数量 */
  num?: number
}

export interface SeeOrderCardProps {
  /**
   * 店铺名称
   * @default ''
   */
  shopName?: string
  /**
   * 订单状态
   * @default 'pending'
   */
  status?: OrderCardStatus
  /**
   * 自定义状态文案（空则按 status 使用内置文案）
   * @default ''
   */
  statusText?: string
  /**
   * 订单号
   * @default ''
   */
  orderNo?: string
  /**
   * 商品列表
   * @default []
   */
  items?: OrderCardItem[]
  /**
   * 合计金额（不传则按商品单价 × 数量计算）
   * @default ''
   */
  totalPrice?: number | string
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 是否显示底部操作区
   * @default true
   */
  isActions?: boolean
  /**
   * 是否禁用点击
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeOrderCardEmits = {
  onClick: []
  onItemClick: [item: OrderCardItem, index: number]
  onAction: [action: string]
}

export interface SeeOrderCardExpose {
  /** 当前状态文案 */
  statusLabel: string
  /** 商品总件数 */
  totalNum: number
  /** 合计金额（两位小数字符串） */
  totalAmount: string
}
