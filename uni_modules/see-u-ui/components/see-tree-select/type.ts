/**
 * SeeTreeSelect 分类选择
 */
export interface TreeSelectChild {
  /** 选项文案 */
  title: string
  /** 唯一 id */
  id: string | number
  /** 是否禁用 */
  isDisabled?: boolean
}

export interface TreeSelectItem {
  /** 左侧导航文案 */
  title: string
  /** 右侧选项 */
  children?: TreeSelectChild[]
  /** 是否禁用 */
  isDisabled?: boolean
  /** 徽标 */
  badge?: string | number
  /** 红点 */
  dot?: boolean
}

export interface SeeTreeSelectProps {
  /**
   * 选中的选项 id（单选为单个值，多选为数组）；支持 v-model
   * @default undefined
   */
  modelValue?: string | number | Array<string | number>
  /**
   * 左侧导航激活索引；支持 v-model:mainActiveIndex
   * @default 0
   */
  mainActiveIndex?: number
  /**
   * 分类数据
   * @default []
   */
  items?: TreeSelectItem[]
  /**
   * 是否多选
   * @default false
   */
  isMultiple?: boolean
  /**
   * 多选时最多可选数量，0 表示不限制
   * @default 0
   */
  max?: number
  /**
   * 组件高度
   * @default '600rpx'
   */
  height?: string
  /**
   * 左侧导航宽度
   * @default '180rpx'
   */
  sidebarWidth?: string
  /**
   * 选中色
   * @default ''
   */
  activeColor?: string
}

export type SeeTreeSelectEmits = {
  'update:modelValue': [value: string | number | Array<string | number>]
  'update:mainActiveIndex': [index: number]
  onClickNav: [index: number, item: TreeSelectItem]
  onClickItem: [child: TreeSelectChild, activeIds: Array<string | number>]
  onChange: [value: string | number | Array<string | number>]
}
