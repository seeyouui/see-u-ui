/** SeeHotelCard 状态 */
export type HotelCardStatus = 'pending' | 'confirmed' | 'checkedIn' | 'completed' | 'cancelled'

export interface SeeHotelCardProps {
  /**
   * 酒店名称
   * @default ''
   */
  name?: string
  /**
   * 酒店图片地址
   * @default ''
   */
  image?: string
  /**
   * 评分（限制在 0-5 之间，非有限数字按 0 处理；为 0 时不显示）
   * @default 0
   */
  rating?: number | string
  /**
   * 房型
   * @default ''
   */
  roomType?: string
  /**
   * 酒店地址
   * @default ''
   */
  address?: string
  /**
   * 入住日期文案
   * @default ''
   */
  checkIn?: string
  /**
   * 离店日期文案
   * @default ''
   */
  checkOut?: string
  /**
   * 入住晚数（向下取整且不小于 0，非有限数字按 0 处理）
   * @default 1
   */
  nights?: number | string
  /**
   * 房间数（向下取整且不小于 0，非有限数字按 0 处理；为 0 时不显示）
   * @default 1
   */
  rooms?: number | string
  /**
   * 入住人数（向下取整且不小于 0，非有限数字按 0 处理；为 0 时不显示）
   * @default 0
   */
  guests?: number | string
  /**
   * 总价
   * @default 0
   */
  price?: number | string
  /**
   * 价格小数位数（0-4）
   * @default 2
   */
  decimals?: number
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 状态
   * @default 'confirmed'
   */
  status?: HotelCardStatus
  /**
   * 自定义按钮文案（空则按状态使用内置文案）
   * @default ''
   */
  buttonText?: string
  /**
   * 是否显示操作按钮
   * @default true
   */
  isShowButton?: boolean
  /**
   * 是否禁用点击与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeHotelCardEmits = {
  onClick: []
  onAction: [status: HotelCardStatus]
}

export interface SeeHotelCardExpose {
  /** 当前状态（非法值回退为 confirmed） */
  status: HotelCardStatus
  /** 规范化后的入住晚数 */
  nights: number
  /** 格式化后的总价（不含货币符号） */
  price: string
  /** 规范化后的评分（0-5） */
  rating: number
}
