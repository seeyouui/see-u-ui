/** SeeBookingCard 状态 */
export type BookingCardStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

export interface SeeBookingCardProps {
  /**
   * 预约项目名称
   * @default ''
   */
  title?: string
  /**
   * 副标题（如门店或服务说明）
   * @default ''
   */
  subtitle?: string
  /**
   * 预约日期文案
   * @default ''
   */
  dateText?: string
  /**
   * 预约时段文案
   * @default ''
   */
  timeText?: string
  /**
   * 地点
   * @default ''
   */
  location?: string
  /**
   * 联系人
   * @default ''
   */
  contact?: string
  /**
   * 预约人数（小于等于 0 时不显示）
   * @default 0
   */
  people?: number
  /**
   * 预约编号
   * @default ''
   */
  bookingNo?: string
  /**
   * 状态
   * @default 'pending'
   */
  status?: BookingCardStatus
  /**
   * 自定义状态文案（空则按状态使用内置文案）
   * @default ''
   */
  statusText?: string
  /**
   * 取消按钮文案（空则使用内置文案）
   * @default ''
   */
  cancelText?: string
  /**
   * 详情按钮文案（空则使用内置文案）
   * @default ''
   */
  detailText?: string
  /**
   * 是否显示取消按钮
   * @default true
   */
  isShowCancel?: boolean
  /**
   * 是否显示详情按钮
   * @default true
   */
  isShowDetail?: boolean
  /**
   * 是否禁用点击并隐藏操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeBookingCardEmits = {
  onClick: []
  onCancel: []
  onDetail: []
}

export interface SeeBookingCardExpose {
  /** 当前状态（非法值回退为 pending） */
  status: BookingCardStatus
  /** 当前状态文案 */
  statusText: string
  /** 取消按钮当前是否可点击 */
  canCancel: boolean
}
