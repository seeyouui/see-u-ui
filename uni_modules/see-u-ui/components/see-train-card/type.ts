/** SeeTrainCard 状态 */
export type TrainCardStatus = 'pending' | 'ticketed' | 'departed' | 'arrived' | 'refunded'

export interface SeeTrainCardProps {
  /**
   * 车次号
   * @default ''
   */
  trainNo?: string
  /**
   * 车次类型文案（如 高铁、动车；为空时不显示）
   * @default ''
   */
  trainType?: string
  /**
   * 出发日期文案
   * @default ''
   */
  dateText?: string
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
   * 出发站
   * @default ''
   */
  fromStation?: string
  /**
   * 到达站
   * @default ''
   */
  toStation?: string
  /**
   * 历时文案（为空时不显示）
   * @default ''
   */
  durationText?: string
  /**
   * 跨天文案（如 +1；为空时不显示）
   * @default ''
   */
  dayOffset?: string
  /**
   * 检票口（为空时不显示）
   * @default ''
   */
  gate?: string
  /**
   * 车厢号（为空时不显示）
   * @default ''
   */
  carriage?: string
  /**
   * 座位号（为空时不显示）
   * @default ''
   */
  seat?: string
  /**
   * 席别（为空时不显示）
   * @default ''
   */
  seatClass?: string
  /**
   * 乘车人（为空时不显示）
   * @default ''
   */
  passenger?: string
  /**
   * 票价（限制为不小于 0，非有限数字按 0 处理）
   * @default 0
   */
  price?: number | string
  /**
   * 价格小数位数（向下取整并限制在 0-4 之间，非有限数字按 2 处理）
   * @default 2
   */
  decimals?: number
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 状态（非法值回退为 ticketed）
   * @default 'ticketed'
   */
  status?: TrainCardStatus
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
   * 无障碍标签（为空时由“火车票”、车次、出发站、到达站与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeTrainCardEmits = {
  onClick: []
  onAction: [status: TrainCardStatus]
}

export interface SeeTrainCardExpose {
  /** 当前状态（非法值回退为 ticketed） */
  status: TrainCardStatus
  /** 格式化后的票价（不含货币符号） */
  price: string
}
