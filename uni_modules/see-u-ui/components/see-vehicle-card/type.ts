/** SeeVehicleCard 状态 */
export type VehicleCardStatus = 'available' | 'inUse' | 'reserved' | 'maintenance' | 'offline'

/** SeeVehicleCard 能源类型 */
export type VehicleCardEnergyType = 'fuel' | 'battery'

export interface SeeVehicleCardProps {
  /**
   * 车辆品牌/型号
   * @default ''
   */
  name?: string
  /**
   * 车牌号（为空时不显示）
   * @default ''
   */
  plateNo?: string
  /**
   * 驾驶员/车主（为空时不显示）
   * @default ''
   */
  driver?: string
  /**
   * 里程（数字或数字字符串按千分位格式化并加 km；其他字符串原样显示；为空时不显示）
   * @default ''
   */
  mileage?: string | number
  /**
   * 油量/电量（数字或数字字符串限制在 0-100 并显示为百分比；其他字符串原样显示；为空时不显示）
   * @default ''
   */
  energyLevel?: string | number
  /**
   * 能源类型（fuel 显示油量，battery 显示电量；非法值回退为 fuel）
   * @default 'fuel'
   */
  energyType?: VehicleCardEnergyType
  /**
   * 年检到期日文案（为空时不显示）
   * @default ''
   */
  inspectionExpiry?: string
  /**
   * 保险到期日文案（为空时不显示）
   * @default ''
   */
  insuranceExpiry?: string
  /**
   * 状态（非法值回退为 available）
   * @default 'available'
   */
  status?: VehicleCardStatus
  /**
   * 自定义预约按钮文案（空则使用内置文案）
   * @default ''
   */
  reserveText?: string
  /**
   * 自定义还车按钮文案（空则使用内置文案）
   * @default ''
   */
  returnText?: string
  /**
   * 自定义上报按钮文案（空则使用内置文案）
   * @default ''
   */
  reportText?: string
  /**
   * 自定义取消预约按钮文案（空则使用内置文案）
   * @default ''
   */
  cancelText?: string
  /**
   * 自定义查看详情按钮文案（空则使用内置文案）
   * @default ''
   */
  detailText?: string
  /**
   * 自定义复制按钮文案（空则使用内置文案）
   * @default ''
   */
  copyText?: string
  /**
   * 是否显示复制车牌号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（可预约为预约，使用中为上报与还车，已预约为取消预约，维修中/离线为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“车辆”、品牌/型号、车牌号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeVehicleCardEmits = {
  onClick: []
  onReserve: []
  onReturn: [status: VehicleCardStatus]
  onReport: [status: VehicleCardStatus]
  onCancel: [status: VehicleCardStatus]
  onDetail: [status: VehicleCardStatus]
  onCopy: [plateNo: string]
}

export interface SeeVehicleCardExpose {
  /** 当前状态（非法值回退为 available） */
  status: VehicleCardStatus
  /** 预约（仅 available 状态且未禁用时触发 onReserve） */
  reserve: () => void
  /** 还车（仅 inUse 状态且未禁用时触发 onReturn） */
  returnVehicle: () => void
  /** 上报（仅 inUse 状态且未禁用时触发 onReport） */
  report: () => void
  /** 取消预约（仅 reserved 状态且未禁用时触发 onCancel） */
  cancel: () => void
  /** 复制车牌号 */
  copy: () => void
}
