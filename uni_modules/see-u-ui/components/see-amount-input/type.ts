/** SeeAmountInput 尺寸 */
export type AmountInputSize = 'small' | 'default' | 'large'

/**
 * SeeAmountInput Props
 */
export interface SeeAmountInputProps {
  /**
   * 金额字符串（v-model，仅数字与一个小数点）
   * @default ''
   */
  modelValue?: string
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 小数位数上限
   * @default 2
   */
  decimals?: number
  /**
   * 最大值（空字符串表示不限制）
   * @default ''
   */
  max?: string | number
  /**
   * 最小值（空字符串表示不限制）
   * @default ''
   */
  min?: string | number
  /**
   * 占位文字
   * @default ''
   */
  placeholder?: string
  /**
   * 尺寸
   * @default 'default'
   */
  size?: AmountInputSize
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 是否只读（仍可点开数字键盘，除非同时禁用）
   * @default false
   */
  isReadonly?: boolean
  /**
   * 是否显示清空
   * @default false
   */
  isClearable?: boolean
  /**
   * 是否内置底部数字键盘（decimal 模式）
   * @default true
   */
  isKeyboard?: boolean
  /**
   * 键盘标题
   * @default ''
   */
  keyboardTitle?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

/**
 * SeeAmountInput Events
 */
export type SeeAmountInputEmits = {
  'update:modelValue': [value: string]
  onChange: [value: string]
  onFocus: []
  onBlur: []
  onClear: []
  onConfirm: [value: string]
}

/**
 * SeeAmountInput Expose
 */
export interface SeeAmountInputExpose {
  /** 打开数字键盘 */
  openKeyboard: () => void
  /** 关闭数字键盘 */
  closeKeyboard: () => void
  /** 清空 */
  clear: () => void
}
