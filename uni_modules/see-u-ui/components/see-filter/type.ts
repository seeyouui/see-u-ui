/**
 * SeeFilter 筛选面板
 */

export type FilterSelectType = 'single' | 'multiple'

export interface FilterOption {
  /** 展示文案 */
  label: string
  /** 选项值 */
  value: string | number
  /** 是否禁用 */
  isDisabled?: boolean
}

export interface FilterGroup {
  /** 分组唯一名（结果字典的 key） */
  name: string
  /** 分组标题 */
  title: string
  /** 选择类型 */
  type?: FilterSelectType
  /** 选项 */
  options: FilterOption[]
}

export type FilterValues = Record<string, string | number | Array<string | number> | null>

export interface SeeFilterProps {
  /**
   * 是否显示（v-model:show）
   * @default false
   */
  show?: boolean
  /**
   * 标题
   * @default '筛选'
   */
  title?: string
  /**
   * 筛选项分组
   * @default []
   */
  groups?: FilterGroup[]
  /**
   * 当前选中值（受控）；未传时组件内部维护草稿
   */
  modelValue?: FilterValues
  /**
   * 重置按钮文案
   * @default '重置'
   */
  resetText?: string
  /**
   * 确认按钮文案
   * @default '确认'
   */
  confirmText?: string
  /**
   * z-index
   * @default 1001
   */
  zIndex?: number
  /**
   * 动画时长
   * @default 300
   */
  duration?: number
  /**
   * 点击遮罩是否关闭
   * @default true
   */
  isCloseOnClickOverlay?: boolean
  /**
   * 是否圆角
   * @default true
   */
  isRound?: boolean
  /**
   * 是否适配安全区
   * @default true
   */
  isSafeArea?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeFilterEmits = {
  'update:show': [value: boolean]
  'update:modelValue': [value: FilterValues]
  /** 点击确认，带回当前选中值 */
  onConfirm: [value: FilterValues]
  /** 点击重置（重置后的值，通常为空） */
  onReset: [value: FilterValues]
  onOpen: []
  onClose: []
}

export type SeeFilterExpose = {
  /** 打开面板 */
  open: () => void
  /** 关闭面板 */
  close: () => void
  /** 重置草稿选中 */
  reset: () => void
}
