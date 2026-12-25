/** 配送方式选项 */
export interface DeliveryOption {
  /** 唯一值 */
  value: string | number
  /** 名称 */
  label: string
  /** 说明（如预计送达时间） */
  desc?: string
  /** 运费（0 表示免运费） */
  fee?: number | string
  /** 是否禁用 */
  disabled?: boolean
}

export interface SeeDeliveryProps {
  /**
   * 当前选中的配送方式（v-model）
   * @default ''
   */
  modelValue?: string | number
  /**
   * 配送方式列表
   * @default []
   */
  options?: DeliveryOption[]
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
   * 货币符号
   * @default '¥'
   */
  currency?: string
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

export type SeeDeliveryEmits = {
  'update:modelValue': [value: string | number]
  onChange: [value: string | number, option: DeliveryOption]
}

export interface SeeDeliveryExpose {
  /** 当前选中的选项 */
  selected: DeliveryOption | undefined
}
