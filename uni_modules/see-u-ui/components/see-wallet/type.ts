/** SeeWallet 主题 */
export type WalletTheme = 'primary' | 'dark'

export interface SeeWalletProps {
  /**
   * 标题（空则使用内置文案）
   * @default ''
   */
  title?: string
  /**
   * 余额
   * @default 0
   */
  balance?: number
  /**
   * 冻结金额（不传则不显示）
   */
  frozen?: number
  /**
   * 积分（不传则不显示）
   */
  points?: number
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
   * 是否隐藏金额（初始值）
   * @default false
   */
  isHidden?: boolean
  /**
   * 是否显示隐藏/显示金额按钮
   * @default true
   */
  isHideable?: boolean
  /**
   * 是否显示充值按钮
   * @default true
   */
  isRechargeable?: boolean
  /**
   * 是否显示提现按钮
   * @default true
   */
  isWithdrawable?: boolean
  /**
   * 充值按钮文案（空则使用内置文案）
   * @default ''
   */
  rechargeText?: string
  /**
   * 提现按钮文案（空则使用内置文案）
   * @default ''
   */
  withdrawText?: string
  /**
   * 主题
   * @default 'primary'
   */
  theme?: WalletTheme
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

export type SeeWalletEmits = {
  onClick: []
  onRecharge: []
  onWithdraw: []
  onToggleHidden: [hidden: boolean]
}

export interface SeeWalletExpose {
  /** 格式化后的余额（含货币符号，不受隐藏影响） */
  formattedBalance: string
  /** 当前是否隐藏金额 */
  isHidden: boolean
  /** 切换隐藏/显示金额 */
  toggleHidden: () => void
}
