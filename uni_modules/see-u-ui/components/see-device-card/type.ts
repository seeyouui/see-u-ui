/** SeeDeviceCard 状态 */
export type DeviceCardStatus = 'online' | 'offline' | 'fault' | 'upgrading' | 'standby'

export interface SeeDeviceCardProps {
  /**
   * 设备名称
   * @default ''
   */
  name?: string
  /**
   * 设备 ID / SN（为空时不显示）
   * @default ''
   */
  deviceId?: string
  /**
   * 房间 / 位置（为空时不显示）
   * @default ''
   */
  location?: string
  /**
   * 设备型号（为空时不显示）
   * @default ''
   */
  model?: string
  /**
   * 固件版本（为空时不显示）
   * @default ''
   */
  firmware?: string
  /**
   * 电量（数字或数字字符串按百分比显示并绘制进度条，限制在 0-100；非数字字符串原样显示；为空时不显示）
   * @default ''
   */
  battery?: number | string
  /**
   * 信号强度（数字或数字字符串按百分比显示并绘制进度条，限制在 0-100；非数字字符串原样显示；为空时不显示）
   * @default ''
   */
  signal?: number | string
  /**
   * 最近活跃时间文案（为空时不显示）
   * @default ''
   */
  lastActive?: string
  /**
   * 状态（非法值回退为 online）
   * @default 'online'
   */
  status?: DeviceCardStatus
  /**
   * 自定义开关按钮文案（空则使用内置文案）
   * @default ''
   */
  toggleText?: string
  /**
   * 自定义控制按钮文案（空则使用内置文案）
   * @default ''
   */
  controlText?: string
  /**
   * 自定义重新连接按钮文案（空则使用内置文案）
   * @default ''
   */
  reconnectText?: string
  /**
   * 自定义诊断按钮文案（空则使用内置文案）
   * @default ''
   */
  diagnoseText?: string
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
   * 是否显示复制设备 ID 按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（在线/待机为开关与控制，离线/故障为重新连接与诊断，升级中为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“设备”、设备名称、设备 ID 与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeDeviceCardEmits = {
  onClick: []
  onToggle: [status: DeviceCardStatus]
  onControl: [status: DeviceCardStatus]
  onReconnect: [status: DeviceCardStatus]
  onDiagnose: [status: DeviceCardStatus]
  onDetail: [status: DeviceCardStatus]
  onCopy: [deviceId: string]
}

export interface SeeDeviceCardExpose {
  /** 当前状态（非法值回退为 online） */
  status: DeviceCardStatus
  /** 开关（仅 online / standby 状态且未禁用时触发 onToggle） */
  toggle: () => void
  /** 控制（仅 online / standby 状态且未禁用时触发 onControl） */
  control: () => void
  /** 重新连接（仅 offline / fault 状态且未禁用时触发 onReconnect） */
  reconnect: () => void
  /** 诊断（仅 offline / fault 状态且未禁用时触发 onDiagnose） */
  diagnose: () => void
  /** 复制设备 ID */
  copy: () => void
}
