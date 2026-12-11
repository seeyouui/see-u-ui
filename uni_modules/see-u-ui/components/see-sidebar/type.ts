/**
 * SeeSidebar 侧边导航
 */
export interface SidebarItem {
  /** 选项标题 */
  title: string
  /** 唯一标识；缺省时用索引 */
  name?: string | number
  /** 是否禁用 */
  isDisabled?: boolean
  /** 徽标内容 */
  badge?: string | number
  /** 是否显示红点 */
  dot?: boolean
}

export interface SeeSidebarProps {
  /**
   * 当前选中项（name 或索引）
   * @default 0
   */
  modelValue?: string | number
  /**
   * 选项列表
   * @default []
   */
  items?: SidebarItem[]
  /**
   * 宽度
   * @default '180rpx'
   */
  width?: string
  /**
   * 选中色（指示条与文字）
   * @default ''
   */
  activeColor?: string
  /**
   * 未选中文字色
   * @default ''
   */
  inactiveColor?: string
  /**
   * 背景色
   * @default ''
   */
  bgColor?: string
  /**
   * 是否显示左侧选中指示条
   * @default true
   */
  showIndicator?: boolean
}

export type SeeSidebarEmits = {
  'update:modelValue': [value: string | number]
  onChange: [value: string | number, index: number, item: SidebarItem]
  onClick: [value: string | number, index: number, item: SidebarItem]
}
