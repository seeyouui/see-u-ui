/** SeeFlightCard 状态 */
export type FlightCardStatus = 'scheduled' | 'boarding' | 'departed' | 'arrived' | 'delayed' | 'cancelled'

export interface SeeFlightCardProps {
  /**
   * 航空公司名称
   * @default ''
   */
  airline?: string
  /**
   * 航班号
   * @default ''
   */
  flightNo?: string
  /**
   * 出发日期文案
   * @default ''
   */
  dateText?: string
  /**
   * 出发机场代码
   * @default ''
   */
  fromCode?: string
  /**
   * 出发城市
   * @default ''
   */
  fromCity?: string
  /**
   * 到达机场代码
   * @default ''
   */
  toCode?: string
  /**
   * 到达城市
   * @default ''
   */
  toCity?: string
  /**
   * 出发时间
   * @default ''
   */
  departTime?: string
  /**
   * 到达时间
   * @default ''
   */
  arriveTime?: string
  /**
   * 飞行时长文案
   * @default ''
   */
  durationText?: string
  /**
   * 经停次数（向下取整且不小于 0，非有限数字按 0 处理；为 0 时显示直飞）
   * @default 0
   */
  stops?: number | string
  /**
   * 到达跨天天数（向下取整且不小于 0，非有限数字按 0 处理；大于 0 时显示 +N）
   * @default 0
   */
  dayOffset?: number | string
  /**
   * 舱位
   * @default ''
   */
  cabin?: string
  /**
   * 登机口
   * @default ''
   */
  gate?: string
  /**
   * 座位号
   * @default ''
   */
  seat?: string
  /**
   * 状态
   * @default 'scheduled'
   */
  status?: FlightCardStatus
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

export type SeeFlightCardEmits = {
  onClick: []
  onAction: [status: FlightCardStatus]
}

export interface SeeFlightCardExpose {
  /** 当前状态（非法值回退为 scheduled） */
  status: FlightCardStatus
  /** 规范化后的经停次数 */
  stops: number
  /** 规范化后的跨天天数 */
  dayOffset: number
}
