/** SeeCheckButton 尺寸 */
export type CheckButtonSize = 'small' | 'default' | 'large'

/** SeeCheckButton 选项 */
export interface CheckButtonOption {
  /** 选项值 */
  value: string | number
  /** 显示文案 */
  label: string
  /** 是否禁用 */
  isDisabled?: boolean
}

/**
 * SeeCheckButton Props
 */
export interface SeeCheckButtonProps {
  /**
   * 选中值；多选时为数组（v-model）
   * @default undefined
   */
  modelValue?: string | number | Array<string | number>
  /**
   * 选项列表
   * @default []
   */
  options?: CheckButtonOption[]
  /**
   * 是否多选
   * @default false
   */
  isMultiple?: boolean
  /**
   * 多选时最多可选数量（<=0 表示不限制）
   * @default 0
   */
  max?: number
  /**
   * 尺寸
   * @default 'default'
   */
  size?: CheckButtonSize
  /**
   * 是否占满整行并均分
   * @default false
   */
  isBlock?: boolean
  /**
   * 是否圆角胶囊样式
   * @default false
   */
  isRound?: boolean
  /**
   * 是否禁用整组
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

/**
 * SeeCheckButton Events
 */
export type SeeCheckButtonEmits = {
  /** v-model 更新 */
  'update:modelValue': [value: string | number | Array<string | number> | undefined]
  /** 选中变化 */
  onChange: [value: string | number | Array<string | number> | undefined, option: CheckButtonOption]
}

/**
 * SeeCheckButton Expose
 */
export interface SeeCheckButtonExpose {
  /** 清空选中 */
  clear: () => void
}
