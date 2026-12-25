/** SeePickupCode 状态 */
export type PickupCodeStatus = 'pending' | 'used' | 'expired'

export interface SeePickupCodeProps {
  /**
   * 取货码
   * @default ''
   */
  code?: string
  /**
   * 每隔几位插入一个空格（0 表示不分组）
   * @default 4
   */
  groupSize?: number
  /**
   * 标题（空则使用内置文案）
   * @default ''
   */
  title?: string
  /**
   * 状态
   * @default 'pending'
   */
  status?: PickupCodeStatus
  /**
   * 自定义状态文案（空则按 status 使用内置文案）
   * @default ''
   */
  statusText?: string
  /**
   * 自提点名称
   * @default ''
   */
  storeName?: string
  /**
   * 自提点地址
   * @default ''
   */
  address?: string
  /**
   * 有效期说明
   * @default ''
   */
  expireText?: string
  /**
   * 提示文案（空则使用内置文案）
   * @default ''
   */
  tip?: string
  /**
   * 是否显示复制按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeePickupCodeEmits = {
  onClick: []
  onCopy: [code: string]
}

export interface SeePickupCodeExpose {
  /** 分组后的取货码 */
  formattedCode: string
  /** 当前状态文案 */
  statusLabel: string
  /** 复制取货码 */
  copy: () => void
}
