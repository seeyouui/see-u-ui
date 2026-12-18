/** SeeLicensePlate 尺寸 */
export type LicensePlateSize = 'small' | 'default' | 'large'

export interface SeeLicensePlateProps {
  /**
   * 车牌号（v-model，自动转大写，忽略空格与分隔点）
   * @default ''
   */
  modelValue?: string
  /**
   * 是否新能源车牌（8 位）
   * @default false
   */
  isNewEnergy?: boolean
  /**
   * 是否显示新能源切换按钮
   * @default false
   */
  isNewEnergyToggle?: boolean
  /**
   * 当前高亮的字符下标（0 起，-1 表示无）
   * @default -1
   */
  activeIndex?: number
  /**
   * 是否显示当前格高亮
   * @default false
   */
  isActive?: boolean
  /**
   * 尺寸
   * @default 'default'
   */
  size?: LicensePlateSize
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeLicensePlateEmits = {
  'update:modelValue': [value: string]
  'update:isNewEnergy': [value: boolean]
  onChange: [value: string]
  onCellClick: [index: number]
  onFocus: [index: number]
}

export interface SeeLicensePlateExpose {
  /** 是否已填满 */
  isComplete: boolean
  /** 当前最大位数（7 或 8） */
  maxLength: number
}
