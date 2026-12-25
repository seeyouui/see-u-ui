/** SeeTicketCard 状态 */
export type TicketCardStatus = 'unused' | 'used' | 'expired' | 'refunded'

/** SeeTicketCard 主题 */
export type TicketCardTheme = 'primary' | 'orange' | 'dark'

export interface SeeTicketCardProps {
  /**
   * 票券标题
   * @default ''
   */
  title?: string
  /**
   * 副标题（如场次、票种）
   * @default ''
   */
  subtitle?: string
  /**
   * 使用时间
   * @default ''
   */
  time?: string
  /**
   * 地点
   * @default ''
   */
  venue?: string
  /**
   * 座位
   * @default ''
   */
  seat?: string
  /**
   * 票券码（按 4 位分组展示）
   * @default ''
   */
  code?: string
  /**
   * 状态
   * @default 'unused'
   */
  status?: TicketCardStatus
  /**
   * 是否显示操作按钮（仅未使用状态显示）
   * @default true
   */
  isActionable?: boolean
  /**
   * 操作按钮文案（空则使用内置文案）
   * @default ''
   */
  actionText?: string
  /**
   * 是否显示复制票券码按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 主题
   * @default 'primary'
   */
  theme?: TicketCardTheme
  /**
   * 是否禁用点击与按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeTicketCardEmits = {
  onClick: []
  onAction: []
  onCopy: [code: string]
}

export interface SeeTicketCardExpose {
  /** 当前状态（非法值回退为 unused） */
  status: TicketCardStatus
  /** 分组展示的票券码 */
  formattedCode: string
  /** 复制票券码 */
  copy: () => void
}
