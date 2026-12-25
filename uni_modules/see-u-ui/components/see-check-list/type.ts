/**
 * SeeCheckList 可勾选列表
 */
export interface CheckListOption {
  /**
   * 选项值
   */
  value: string | number
  /**
   * 标题
   */
  title: string
  /**
   * 描述
   */
  label?: string
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
}

export interface SeeCheckListProps {
  /**
   * 选中值（多选为数组；单选为单值）
   */
  modelValue?: Array<string | number> | string | number
  /**
   * 选项列表
   * @default []
   */
  options?: CheckListOption[]
  /**
   * 是否多选
   * @default true
   */
  multiple?: boolean
  /**
   * 多选最大数量（0 表示不限制）
   * @default 0
   */
  max?: number
  /**
   * 是否圆角卡片分组
   * @default false
   */
  isInset?: boolean
  /**
   * 分组标题
   * @default ''
   */
  title?: string
  /**
   * 选中图标颜色
   * @default 'var(--see-primary)'
   */
  checkedColor?: string
  /**
   * 是否禁用（父级 Form 禁用时同样生效）
   * @default false
   */
  isDisabled?: boolean
  /**
   * 是否只读（父级 Form 只读时同样生效）
   * @default false
   */
  isReadonly?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeCheckListEmits = {
  'update:modelValue': [value: Array<string | number> | string | number | undefined]
  onChange: [value: Array<string | number> | string | number | undefined, option: CheckListOption]
  onDisabledClick: [option: CheckListOption]
}
