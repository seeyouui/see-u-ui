/** SeeRedPacket 状态 */
export type RedPacketStatus = 'unopened' | 'opened' | 'expired' | 'empty'

/** SeeRedPacket 主题 */
export type RedPacketTheme = 'red' | 'gold'

export interface SeeRedPacketProps {
  /**
   * 发送者名称
   * @default ''
   */
  sender?: string
  /**
   * 祝福语（空则使用内置文案）
   * @default ''
   */
  blessing?: string
  /**
   * 红包金额（已领取时显示）
   * @default 0
   */
  amount?: number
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
   * 状态
   * @default 'unopened'
   */
  status?: RedPacketStatus
  /**
   * 开红包按钮文案（空则使用内置文案）
   * @default ''
   */
  openText?: string
  /**
   * 过期时间提示
   * @default ''
   */
  expireText?: string
  /**
   * 主题
   * @default 'red'
   */
  theme?: RedPacketTheme
  /**
   * 是否禁用点击与开红包
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeRedPacketEmits = {
  onClick: []
  onOpen: []
}

export interface SeeRedPacketExpose {
  /** 当前状态（非法值回退为 unopened） */
  status: RedPacketStatus
  /** 格式化后的金额（含货币符号） */
  formattedAmount: string
}
