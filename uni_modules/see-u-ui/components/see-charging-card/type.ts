/** SeeChargingCard 状态 */
export type ChargingCardStatus = 'idle' | 'charging' | 'completed' | 'fault' | 'reserved'

export interface SeeChargingCardProps {
  /**
   * 充电站名称
   * @default ''
   */
  stationName?: string
  /**
   * 充电枪 / 充电桩编号（为空时不显示）
   * @default ''
   */
  chargerCode?: string
  /**
   * 接口类型，如直流快充 / 交流慢充（为空时不显示）
   * @default ''
   */
  connectorType?: string
  /**
   * 充电功率（非负有限数字或数字字符串显示为 kW，非数字字符串原样显示，负数或非有限数字不显示）
   * @default ''
   */
  power?: number | string
  /**
   * 电池 SOC（数字或数字字符串按百分比显示并带进度条，限制在 0-100，非数字字符串原样显示且不带进度条，为空或非有限数字不显示）
   * @default ''
   */
  soc?: number | string
  /**
   * 已充电量（非负有限数字或数字字符串显示为 kWh，非数字字符串原样显示，负数或非有限数字不显示）
   * @default ''
   */
  energy?: number | string
  /**
   * 已充时长文案（为空时不显示）
   * @default ''
   */
  duration?: string
  /**
   * 充电费用（非负有限数字或数字字符串保留两位小数并加货币符号，非数字字符串原样显示，负数或非有限数字不显示）
   * @default ''
   */
  amount?: number | string
  /**
   * 货币符号（费用为数字时使用）
   * @default '¥'
   */
  currency?: string
  /**
   * 状态（非法值回退为 idle）
   * @default 'idle'
   */
  status?: ChargingCardStatus
  /**
   * 自定义预约按钮文案（空则使用内置文案）
   * @default ''
   */
  reserveText?: string
  /**
   * 自定义开始充电按钮文案（空则使用内置文案）
   * @default ''
   */
  startText?: string
  /**
   * 自定义停止充电按钮文案（空则使用内置文案）
   * @default ''
   */
  stopText?: string
  /**
   * 自定义支付按钮文案（空则使用内置文案）
   * @default ''
   */
  payText?: string
  /**
   * 自定义查看详情按钮文案（空则使用内置文案）
   * @default ''
   */
  detailText?: string
  /**
   * 自定义报修按钮文案（空则使用内置文案）
   * @default ''
   */
  reportText?: string
  /**
   * 自定义取消预约按钮文案（空则使用内置文案）
   * @default ''
   */
  cancelText?: string
  /**
   * 自定义复制按钮文案（空则使用内置文案）
   * @default ''
   */
  copyText?: string
  /**
   * 是否显示复制充电枪编号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示电池 SOC
   * @default true
   */
  isShowSoc?: boolean
  /**
   * 是否显示操作按钮（空闲为预约与开始充电，充电中为停止充电，已完成为查看详情与支付，故障为查看详情与报修，已预约为取消预约与开始充电）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“充电”、充电站名称、充电枪编号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeChargingCardEmits = {
  onClick: []
  onReserve: [status: ChargingCardStatus]
  onStart: [status: ChargingCardStatus]
  onStop: [status: ChargingCardStatus]
  onPay: [status: ChargingCardStatus]
  onDetail: [status: ChargingCardStatus]
  onReport: [status: ChargingCardStatus]
  onCancel: [status: ChargingCardStatus]
  onCopy: [chargerCode: string]
}

export interface SeeChargingCardExpose {
  /** 当前状态（非法值回退为 idle） */
  status: ChargingCardStatus
  /** 电池 SOC 百分比（0-100 的整数；无有效数值时为 0） */
  soc: number
  /** 预约（仅 idle 状态且未禁用时触发 onReserve） */
  reserve: () => void
  /** 开始充电（仅 idle 或 reserved 状态且未禁用时触发 onStart） */
  start: () => void
  /** 停止充电（仅 charging 状态且未禁用时触发 onStop） */
  stop: () => void
  /** 支付（仅 completed 状态且未禁用时触发 onPay） */
  pay: () => void
  /** 报修（仅 fault 状态且未禁用时触发 onReport） */
  report: () => void
  /** 取消预约（仅 reserved 状态且未禁用时触发 onCancel） */
  cancel: () => void
  /** 复制充电枪编号 */
  copy: () => void
}
