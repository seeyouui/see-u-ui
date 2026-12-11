/**
 * SeeArea 省市区选择
 */

/** Vant 兼容的地区数据 */
export interface AreaList {
  province_list: Record<string, string>
  city_list: Record<string, string>
  county_list: Record<string, string>
}

/** 树形地区选项 */
export interface AreaOption {
  text: string
  value: string | number
  children?: AreaOption[]
  disabled?: boolean
}

/** 选中结果 */
export interface AreaResult {
  /** 选中码路径 */
  codes: (string | number)[]
  /** 选中文案路径 */
  texts: string[]
  /** 拼接后的地址文案 */
  address: string
}

export interface SeeAreaProps {
  /**
   * 是否显示（v-model:show）
   * @default false
   */
  show?: boolean
  /**
   * 当前选中码路径（v-model）
   * @default []
   */
  modelValue?: (string | number)[]
  /**
   * Vant 风格地区数据（与 options 二选一）
   */
  areaList?: AreaList
  /**
   * 树形地区选项
   * @default []
   */
  options?: AreaOption[]
  /**
   * 显示列数：3=省市区，2=省市
   * @default 3
   */
  columnsNum?: 2 | 3
  /**
   * 标题
   * @default '请选择地区'
   */
  title?: string
  /**
   * 确认按钮文字
   * @default '确认'
   */
  confirmText?: string
  /**
   * 取消按钮文字
   * @default '取消'
   */
  cancelText?: string
  /**
   * 每列可见项数
   * @default 5
   */
  visibleItemCount?: number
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
   * z-index
   * @default 1001
   */
  zIndex?: number
}

export type SeeAreaEmits = {
  'update:show': [value: boolean]
  'update:modelValue': [value: (string | number)[]]
  /** 确认选择 */
  onConfirm: [result: AreaResult]
  /** 取消 */
  onCancel: []
  /** 列变化 */
  onChange: [result: AreaResult]
}
