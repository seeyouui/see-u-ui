/**
 * SeeSortButton 排序按钮
 */
export type SortButtonOrder = '' | 'asc' | 'desc'

export interface SeeSortButtonProps {
  /**
   * 当前排序（v-model）；空字符串表示未排序
   * @default ''
   */
  modelValue?: SortButtonOrder
  /**
   * 按钮文案（也可用默认插槽）
   * @default ''
   */
  title?: string
  /**
   * 点击是否允许回到未排序（asc → desc → ''）
   * @default true
   */
  isAllowReset?: boolean
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 激活色（升/降序箭头与文字）
   * @default 'var(--see-primary, #3c9cff)'
   */
  activeColor?: string
  /**
   * 默认文字/箭头色
   * @default 'var(--see-main-color)'
   */
  color?: string
  /**
   * 无障碍标签（默认用 title）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeSortButtonEmits = {
  'update:modelValue': [value: SortButtonOrder]
  /** 排序变化 */
  onChange: [value: SortButtonOrder]
  onClick: []
}
