/** SeeInstallment 分期方案 */
export interface InstallmentPlan {
  /** 分期期数 */
  periods: number
  /** 手续费率（如 0.02 表示 2%），缺省时使用组件的 feeRate */
  feeRate?: number
  /** 自定义方案说明 */
  label?: string
}

/** 计算后的分期方案 */
export interface InstallmentOption {
  /** 分期期数 */
  periods: number
  /** 每期应还金额 */
  monthly: number
  /** 手续费总额 */
  fee: number
  /** 手续费率 */
  feeRate: number
  /** 是否免手续费 */
  free: boolean
  /** 自定义方案说明 */
  label: string
}

export interface SeeInstallmentProps {
  /**
   * 分期金额
   * @default 0
   */
  amount?: number
  /**
   * 分期方案列表
   * @default [{ periods: 3 }, { periods: 6 }, { periods: 12 }]
   */
  plans?: InstallmentPlan[]
  /**
   * 默认手续费率（方案未单独设置 feeRate 时使用）
   * @default 0
   */
  feeRate?: number
  /**
   * 当前选中的期数（v-model）
   * @default 0
   */
  modelValue?: number
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 金额小数位数
   * @default 2
   */
  decimals?: number
  /**
   * 标题（空则使用内置文案）
   * @default ''
   */
  title?: string
  /**
   * 确认按钮文案（空则使用内置文案）
   * @default ''
   */
  confirmText?: string
  /**
   * 是否显示确认按钮
   * @default true
   */
  isShowConfirm?: boolean
  /**
   * 是否禁用选择与确认
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeInstallmentEmits = {
  'update:modelValue': [periods: number]
  onChange: [periods: number, option: InstallmentOption]
  onConfirm: [periods: number, option: InstallmentOption]
}

export interface SeeInstallmentExpose {
  /** 当前选中的期数（未匹配时为第一个有效方案，无方案时为 0） */
  selected: number
  /** 计算后的有效方案列表 */
  options: InstallmentOption[]
}
