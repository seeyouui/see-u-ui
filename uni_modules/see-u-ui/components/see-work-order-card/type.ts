/** SeeWorkOrderCard 状态 */
export type WorkOrderCardStatus = 'open' | 'processing' | 'resolved' | 'closed' | 'canceled'

/** SeeWorkOrderCard 优先级 */
export type WorkOrderCardPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface SeeWorkOrderCardProps {
  /**
   * 工单标题
   * @default ''
   */
  title?: string
  /**
   * 工单编号（为空时不显示）
   * @default ''
   */
  orderNo?: string
  /**
   * 优先级（非法值回退为 medium）
   * @default 'medium'
   */
  priority?: WorkOrderCardPriority
  /**
   * 工单分类（为空时不显示）
   * @default ''
   */
  category?: string
  /**
   * 报修人/提交人（为空时不显示）
   * @default ''
   */
  reporter?: string
  /**
   * 处理人（为空时不显示）
   * @default ''
   */
  assignee?: string
  /**
   * 创建时间文案（为空时不显示）
   * @default ''
   */
  createdTime?: string
  /**
   * 截止时间文案（为空时不显示）
   * @default ''
   */
  dueTime?: string
  /**
   * 问题描述（为空时不显示；最多显示 2 行，超出省略）
   * @default ''
   */
  description?: string
  /**
   * 状态（非法值回退为 open）
   * @default 'open'
   */
  status?: WorkOrderCardStatus
  /**
   * 自定义接单按钮文案（空则使用内置文案）
   * @default ''
   */
  acceptText?: string
  /**
   * 自定义开始处理按钮文案（空则使用内置文案）
   * @default ''
   */
  startText?: string
  /**
   * 自定义解决按钮文案（空则使用内置文案）
   * @default ''
   */
  resolveText?: string
  /**
   * 自定义完成按钮文案（空则使用内置文案）
   * @default ''
   */
  completeText?: string
  /**
   * 自定义查看详情按钮文案（空则使用内置文案）
   * @default ''
   */
  detailText?: string
  /**
   * 自定义重新打开按钮文案（空则使用内置文案）
   * @default ''
   */
  reopenText?: string
  /**
   * 自定义复制按钮文案（空则使用内置文案）
   * @default ''
   */
  copyText?: string
  /**
   * 是否显示复制工单编号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（待受理为接单与开始处理，处理中为解决与完成，已解决/已关闭/已取消为查看详情与重新打开）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“工单”、工单标题、工单编号、优先级文案与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeWorkOrderCardEmits = {
  onClick: []
  onAccept: []
  onStart: []
  onResolve: []
  onComplete: []
  onDetail: [status: WorkOrderCardStatus]
  onReopen: [status: WorkOrderCardStatus]
  onCopy: [orderNo: string]
}

export interface SeeWorkOrderCardExpose {
  /** 当前状态（非法值回退为 open） */
  status: WorkOrderCardStatus
  /** 当前优先级（非法值回退为 medium） */
  priority: WorkOrderCardPriority
  /** 接单（仅 open 状态且未禁用时触发 onAccept） */
  accept: () => void
  /** 开始处理（仅 open 状态且未禁用时触发 onStart） */
  start: () => void
  /** 解决（仅 processing 状态且未禁用时触发 onResolve） */
  resolve: () => void
  /** 完成（仅 processing 状态且未禁用时触发 onComplete） */
  complete: () => void
  /** 重新打开（仅 resolved/closed/canceled 状态且未禁用时触发 onReopen） */
  reopen: () => void
  /** 复制工单编号 */
  copy: () => void
}
