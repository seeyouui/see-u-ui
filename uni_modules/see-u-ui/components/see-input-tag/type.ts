/** SeeInputTag 尺寸 */
export type InputTagSize = 'small' | 'default' | 'large'

/** SeeInputTag 标签色系 */
export type InputTagType = 'primary' | 'success' | 'warning' | 'error' | 'info'

/**
 * SeeInputTag Props
 */
export interface SeeInputTagProps {
  /**
   * 标签数组（v-model）
   * @default []
   */
  modelValue?: string[]
  /**
   * 占位文字
   * @default ''
   */
  placeholder?: string
  /**
   * 尺寸
   * @default 'default'
   */
  size?: InputTagSize
  /**
   * 标签样式类型
   * @default 'primary'
   */
  tagType?: InputTagType
  /**
   * 最大标签数量（<=0 表示不限制）
   * @default 0
   */
  max?: number
  /**
   * 单个标签最大字符数（<=0 表示不限制）
   * @default 0
   */
  maxLength?: number
  /**
   * 触发生成标签的分隔符（如 ',' 或 ' '，为空时不按分隔符拆分）
   * @default ','
   */
  delimiter?: string
  /**
   * 失焦时是否自动提交当前输入
   * @default true
   */
  isSaveOnBlur?: boolean
  /**
   * 是否允许重复标签
   * @default false
   */
  isAllowDuplicate?: boolean
  /**
   * 是否自动去除首尾空白
   * @default true
   */
  isTrim?: boolean
  /**
   * 是否显示一键清空按钮
   * @default false
   */
  isClearable?: boolean
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 是否只读
   * @default false
   */
  isReadonly?: boolean
  /**
   * 可选的快捷推荐标签
   * @default []
   */
  suggestions?: string[]
  /** 自定义校验函数，返回 false 时阻止添加 */
  validate?: (value: string) => boolean
  /**
   * 容器无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

/**
 * SeeInputTag Events
 */
export type SeeInputTagEmits = {
  /** v-model 更新 */
  'update:modelValue': [value: string[]]
  /** 标签列表变化 */
  onChange: [value: string[]]
  /** 新增标签 */
  onAdd: [tag: string, value: string[]]
  /** 移除标签 */
  onRemove: [tag: string, index: number, value: string[]]
  /** 清空所有标签 */
  onClear: []
  /** 超出 max 限制 */
  onExceed: [tag: string, max: number]
  /** 重复标签被拦截 */
  onDuplicate: [tag: string]
  /** 输入框获得焦点 */
  onFocus: []
  /** 输入框失去焦点 */
  onBlur: []
}

/**
 * SeeInputTag Expose
 */
export interface SeeInputTagExpose {
  /** 聚焦输入框 */
  focus: () => void
  /** 失焦输入框 */
  blur: () => void
  /** 清空所有标签 */
  clear: () => void
  /** 编程式添加标签，返回是否添加成功 */
  addTag: (raw: string) => boolean
}
