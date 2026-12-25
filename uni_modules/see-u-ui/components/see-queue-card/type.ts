/** SeeQueueCard 状态 */
export type QueueCardStatus = 'waiting' | 'called' | 'passed' | 'done'

export interface SeeQueueCardProps {
  /**
   * 门店名称
   * @default ''
   */
  storeName?: string
  /**
   * 我的排队号码
   * @default ''
   */
  queueNo?: string
  /**
   * 桌型或队列说明（如 小桌 1-2 人）
   * @default ''
   */
  typeText?: string
  /**
   * 当前叫号
   * @default ''
   */
  currentNo?: string
  /**
   * 前方等待数
   * @default 0
   */
  ahead?: number
  /**
   * 预计等待分钟数
   * @default 0
   */
  waitMinutes?: number
  /**
   * 提示文案
   * @default ''
   */
  tipText?: string
  /**
   * 状态
   * @default 'waiting'
   */
  status?: QueueCardStatus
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
   * 刷新按钮文案（空则使用内置文案）
   * @default ''
   */
  refreshText?: string
  /**
   * 是否显示取消按钮
   * @default true
   */
  isShowCancel?: boolean
  /**
   * 是否显示刷新按钮
   * @default true
   */
  isShowRefresh?: boolean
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

export type SeeQueueCardEmits = {
  onClick: []
  onCancel: []
  onRefresh: []
}

export interface SeeQueueCardExpose {
  /** 当前状态（非法值回退为 waiting） */
  status: QueueCardStatus
  /** 前方等待数（向下取整且不小于 0） */
  ahead: number
  /** 预计等待分钟数（向下取整且不小于 0） */
  waitMinutes: number
}
