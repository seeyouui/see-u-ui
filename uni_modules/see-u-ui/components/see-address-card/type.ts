export interface SeeAddressCardProps {
  /**
   * 收货人姓名
   * @default ''
   */
  name?: string
  /**
   * 手机号
   * @default ''
   */
  phone?: string
  /**
   * 详细地址
   * @default ''
   */
  address?: string
  /**
   * 是否默认地址（显示默认标签）
   * @default false
   */
  isDefault?: boolean
  /**
   * 默认标签文案（空则使用内置文案）
   * @default ''
   */
  defaultText?: string
  /**
   * 自定义标签（如公司、家）
   * @default ''
   */
  tag?: string
  /**
   * 是否显示右侧箭头
   * @default true
   */
  isArrow?: boolean
  /**
   * 是否显示编辑按钮
   * @default false
   */
  isEditable?: boolean
  /**
   * 空状态文案（姓名与地址都为空时显示，空则使用内置文案）
   * @default ''
   */
  emptyText?: string
  /**
   * 是否禁用点击
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeAddressCardEmits = {
  onClick: []
  onEdit: []
}

export interface SeeAddressCardExpose {
  /** 是否为空（姓名与地址都为空） */
  isEmpty: boolean
}
