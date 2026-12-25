/** SeeStoreCard 营业状态 */
export type StoreCardStatus = 'open' | 'closed' | 'rest'

export interface SeeStoreCardProps {
  /**
   * 门店名称
   * @default ''
   */
  name?: string
  /**
   * 门店图片地址（为空时显示占位图标）
   * @default ''
   */
  image?: string
  /**
   * 门店地址
   * @default ''
   */
  address?: string
  /**
   * 距离文案（如 1.2km）
   * @default ''
   */
  distance?: string
  /**
   * 营业时间
   * @default ''
   */
  hours?: string
  /**
   * 联系电话（为空时不显示电话按钮）
   * @default ''
   */
  phone?: string
  /**
   * 营业状态
   * @default 'open'
   */
  status?: StoreCardStatus
  /**
   * 自定义状态文案（空则按 status 使用内置文案）
   * @default ''
   */
  statusText?: string
  /**
   * 标签列表
   * @default []
   */
  tags?: string[]
  /**
   * 是否显示电话按钮
   * @default true
   */
  isCallable?: boolean
  /**
   * 是否显示导航按钮
   * @default true
   */
  isNavigable?: boolean
  /**
   * 是否禁用点击
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeStoreCardEmits = {
  onClick: []
  onCall: [phone: string]
  onNavigate: []
}

export interface SeeStoreCardExpose {
  /** 当前状态文案 */
  statusLabel: string
  /** 拨打门店电话 */
  call: () => void
}
