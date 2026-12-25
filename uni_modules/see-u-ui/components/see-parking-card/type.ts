/** SeeParkingCard 状态 */
export type ParkingCardStatus = 'parking' | 'unpaid' | 'paid' | 'finished'

export interface SeeParkingCardProps {
  /**
   * 车牌号
   * @default ''
   */
  plate?: string
  /**
   * 停车场名称
   * @default ''
   */
  lotName?: string
  /**
   * 入场时间文案
   * @default ''
   */
  entryTime?: string
  /**
   * 停车时长（分钟）
   * @default 0
   */
  duration?: number
  /**
   * 停车费用
   * @default 0
   */
  fee?: number | string
  /**
   * 费用小数位数（0-4）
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
   * @default 'parking'
   */
  status?: ParkingCardStatus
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

export type SeeParkingCardEmits = {
  onClick: []
  onAction: [status: ParkingCardStatus]
}

export interface SeeParkingCardExpose {
  /** 当前状态（非法值回退为 parking） */
  status: ParkingCardStatus
  /** 停车时长分钟数（向下取整且不小于 0） */
  duration: number
  /** 格式化后的费用（不含货币符号） */
  fee: string
}
