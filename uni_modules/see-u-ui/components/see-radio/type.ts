/**
 * Radio 组件类型定义
 */

/** Radio 尺寸 */
export type RadioSize = 'small' | 'default' | 'large'

/** Radio 组件 Props */
export interface RadioProps {
  /** 选项值 */
  label?: string | number | boolean
  /** 是否禁用 */
  isDisabled?: boolean
  /** 尺寸 */
  size?: RadioSize
  /** 是否显示边框 */
  isBorder?: boolean
  /** 选中时颜色 */
  checkedColor?: string
  /** 表单字段名 */
  name?: string
  /** v-model 绑定值（独立使用时） */
  modelValue?: string | number | boolean
}

/** Radio 事件 */
export type RadioEmits = {
  /** 状态变化时触发 */
  onChange: [value: string | number | boolean]
  /** v-model 更新 */
  'update:modelValue': [value: string | number | boolean]
}

/** RadioGroup 组件 Props */
export interface RadioGroupProps {
  /** 绑定值（v-model） */
  modelValue?: string | number | boolean
  /** 是否禁用整组 */
  isDisabled?: boolean
  /** 是否只读整组 */
  isReadonly?: boolean
  /** 尺寸 */
  size?: RadioSize
  /** 是否显示边框 */
  isBorder?: boolean
  /** 是否行内排列 */
  isInline?: boolean
  /** 选中时颜色 */
  checkedColor?: string
  /** 表单字段名 */
  name?: string
}

/** RadioGroup 事件 */
export interface RadioGroupEmits {
  /** 值变化时触发 */
  onChange: (value: string | number | boolean) => void
}

/** RadioGroup provide 的上下文类型 */
export interface RadioGroupContext {
  /** 当前选中的值 */
  modelValue: string | number | boolean
  /** 是否禁用 */
  isDisabled: boolean
  /** 是否只读 */
  isReadonly: boolean
  /** 尺寸 */
  size: RadioSize
  /** 是否显示边框 */
  isBorder: boolean
  /** 选中时颜色 */
  checkedColor: string
  /** 更新选中值 */
  updateValue: (label: string | number | boolean) => void
  /** 注册子 Radio（用于方向键导航与 roving tabindex） */
  register?: (item: RadioGroupItem) => void
  /** 注销子 Radio */
  unregister?: (item: RadioGroupItem) => void
  /** 已注册的子 Radio 列表（按注册顺序） */
  items?: RadioGroupItem[]
  /** 组内唯一的 Tab 焦点目标；旧版上下文不提供此字段 */
  readonly focusTarget?: RadioGroupItem
}

/** 注册到 RadioGroup 的子 Radio */
export interface RadioGroupItem {
  /** 选项值 */
  label: string | number | boolean
  /** 是否禁用或只读（不可通过键盘选中） */
  isUnavailable: () => boolean
  /** 聚焦该 Radio（H5） */
  focus: () => void
}

export type { FormContext } from '../../utils/shared/form-types'
