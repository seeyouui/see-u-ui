/** SeeAutoComplete 尺寸 */
export type AutoCompleteSize = 'small' | 'default' | 'large'

/** SeeAutoComplete 弹层方向 */
export type AutoCompletePlacement = 'bottom' | 'top'

/** 自动补全选项对象 */
export interface AutoCompleteOption {
  /** 选中后回填的值 */
  value: string
  /** 展示文案（默认同 value） */
  label?: string
  /** 辅助说明文字 */
  description?: string
  /** 是否禁用该项 */
  isDisabled?: boolean
}

/** 候选项输入类型 */
export type AutoCompleteOptionInput = string | AutoCompleteOption

/** 异步或同步联想查询函数 */
export type FetchSuggestionsFn = (query: string) => AutoCompleteOptionInput[] | Promise<AutoCompleteOptionInput[]>

/**
 * SeeAutoComplete Props
 */
export interface SeeAutoCompleteProps {
  /**
   * 输入值（v-model）
   * @default ''
   */
  modelValue?: string
  /**
   * 静态候选项列表
   * @default []
   */
  options?: AutoCompleteOptionInput[]
  /** 同步或异步候选查询函数（传入后优先于静态 options） */
  fetchSuggestions?: FetchSuggestionsFn
  /**
   * 输入防抖间隔（ms，仅 fetchSuggestions 生效）
   * @default 150
   */
  debounce?: number
  /**
   * 是否对静态 options 执行本地忽略大小写筛选
   * @default true
   */
  isFilterLocal?: boolean
  /**
   * 是否高亮候选文案中匹配输入的片段
   * @default true
   */
  isHighlight?: boolean
  /**
   * 聚焦时是否立即展开候选面板
   * @default true
   */
  isTriggerOnFocus?: boolean
  /**
   * 最大展示候选条数（<=0 表示不限制）
   * @default 0
   */
  maxSuggestions?: number
  /**
   * 尺寸
   * @default 'default'
   */
  size?: AutoCompleteSize
  /**
   * 候选面板展开方向
   * @default 'bottom'
   */
  placement?: AutoCompletePlacement
  /**
   * 占位文字
   * @default ''
   */
  placeholder?: string
  /**
   * 无匹配结果提示文字
   * @default ''
   */
  emptyText?: string
  /**
   * 异步加载提示文字
   * @default ''
   */
  loadingText?: string
  /**
   * 是否显示清空按钮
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
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

/**
 * SeeAutoComplete Events
 */
export type SeeAutoCompleteEmits = {
  /** v-model 更新 */
  'update:modelValue': [value: string]
  /** 选中候选项 */
  onSelect: [option: AutoCompleteOption]
  /** 输入值变化 */
  onChange: [value: string]
  /** 获得焦点 */
  onFocus: []
  /** 失去焦点 */
  onBlur: []
  /** 点击清空按钮 */
  onClear: []
}

/**
 * SeeAutoComplete Expose
 */
export interface SeeAutoCompleteExpose {
  /** 打开候选面板 */
  open: () => void
  /** 关闭候选面板 */
  close: () => void
  /** 清空输入值 */
  clear: () => void
}
