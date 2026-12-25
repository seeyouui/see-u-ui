/** 支付方式选项 */
export interface PayMethodOption {
  /** 唯一值 */
  value: string | number
  /** 名称 */
  label: string
  /** 说明（如余额、优惠提示） */
  desc?: string
  /** 图标文字或 emoji（无 icon 图片时显示） */
  icon?: string
  /** 图标图片地址 */
  iconUrl?: string
  /** 右侧标签（如推荐） */
  tag?: string
  /** 是否禁用 */
  disabled?: boolean
}

export interface SeePayMethodProps {
  /**
   * 当前选中的支付方式（v-model）
   * @default ''
   */
  modelValue?: string | number
  /**
   * 支付方式列表
   * @default []
   */
  options?: PayMethodOption[]
  /**
   * 标题（空则使用内置文案）
   * @default ''
   */
  title?: string
  /**
   * 是否显示标题
   * @default true
   */
  isTitle?: boolean
  /**
   * 是否禁用整个组件
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeePayMethodEmits = {
  'update:modelValue': [value: string | number]
  onChange: [value: string | number, option: PayMethodOption]
}

export interface SeePayMethodExpose {
  /** 当前选中的选项 */
  selected: PayMethodOption | undefined
}
