/** SeeLogistics 物流状态 */
export type LogisticsStatus = 'pending' | 'transit' | 'delivering' | 'signed' | 'exception'

export interface SeeLogisticsProps {
  /**
   * 物流状态
   * @default 'transit'
   */
  status?: LogisticsStatus
  /**
   * 自定义状态文案（空则按 status 使用内置文案）
   * @default ''
   */
  statusText?: string
  /**
   * 最新轨迹描述
   * @default ''
   */
  latestText?: string
  /**
   * 最新轨迹时间
   * @default ''
   */
  latestTime?: string
  /**
   * 承运商名称
   * @default ''
   */
  company?: string
  /**
   * 运单号
   * @default ''
   */
  trackingNo?: string
  /**
   * 是否显示复制运单号
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否禁用点击查看详情
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeLogisticsEmits = {
  onClick: []
  onCopy: [trackingNo: string]
}

export interface SeeLogisticsExpose {
  /** 当前状态文案 */
  statusLabel: string
  /** 复制运单号 */
  copy: () => void
}
