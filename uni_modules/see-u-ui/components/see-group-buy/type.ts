/** SeeGroupBuy 状态 */
export type GroupBuyStatus = 'ongoing' | 'success' | 'failed' | 'ended'

export interface SeeGroupBuyProps {
  /**
   * 商品标题
   * @default ''
   */
  title?: string
  /**
   * 商品图片地址
   * @default ''
   */
  image?: string
  /**
   * 拼团价
   * @default 0
   */
  price?: number
  /**
   * 原价（不传或为 0 则不显示）
   * @default 0
   */
  originPrice?: number
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 小数位数
   * @default 2
   */
  decimals?: number
  /**
   * 成团所需人数
   * @default 2
   */
  groupSize?: number
  /**
   * 已参团人数
   * @default 0
   */
  joined?: number
  /**
   * 已参团成员头像地址列表
   * @default []
   */
  avatars?: string[]
  /**
   * 倒计时或时间提示文案（如 剩余 02:10:00）
   * @default ''
   */
  timeText?: string
  /**
   * 状态
   * @default 'ongoing'
   */
  status?: GroupBuyStatus
  /**
   * 按钮文案（空则按状态使用内置文案）
   * @default ''
   */
  buttonText?: string
  /**
   * 是否显示成员头像
   * @default true
   */
  isShowAvatars?: boolean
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

export type SeeGroupBuyEmits = {
  onClick: []
  onJoin: []
}

export interface SeeGroupBuyExpose {
  /** 当前状态（非法值回退为 ongoing） */
  status: GroupBuyStatus
  /** 还差人数（已成团时为 0） */
  remaining: number
  /** 格式化后的拼团价（含货币符号） */
  formattedPrice: string
}
