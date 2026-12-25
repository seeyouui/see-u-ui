/**
 * SeeTimeSelect 时间段选择
 */
export interface SeeTimeSelectProps {
  /**
   * 当前选中时间（HH:mm），空字符串表示未选
   * @default ''
   */
  modelValue?: string
  /**
   * 起始时间（HH:mm）
   * @default '09:00'
   */
  start?: string
  /**
   * 结束时间（HH:mm）
   * @default '18:00'
   */
  end?: string
  /**
   * 步长（分钟）
   * @default 30
   */
  step?: number
  /**
   * 可选的最小时间（HH:mm），早于此的选项禁用
   * @default ''
   */
  minTime?: string
  /**
   * 可选的最大时间（HH:mm），晚于此的选项禁用
   * @default ''
   */
  maxTime?: string
  /**
   * 占位文案
   * @default ''
   */
  placeholder?: string
  /**
   * 弹层标题
   * @default ''
   */
  title?: string
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 是否只读（父级 Form 的 isReadonly 也会生效）
   * @default false
   */
  isReadonly?: boolean
  /**
   * 是否可清空
   * @default false
   */
  isClearable?: boolean
  /**
   * 列表最大高度
   * @default '50vh'
   */
  maxHeight?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeTimeSelectEmits = {
  'update:modelValue': [value: string]
  /** 选中变化 */
  onChange: [value: string]
  /** 清空 */
  onClear: []
  /** 打开弹层 */
  onOpen: []
  /** 关闭弹层 */
  onClose: []
}

export interface SeeTimeSelectExpose {
  /** 打开选择面板 */
  open: () => void
  /** 关闭选择面板 */
  close: () => void
}
