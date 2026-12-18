export interface SeeCartBarProps {
  /**
   * 是否全选（v-model:is-checked-all）
   * @default false
   */
  isCheckedAll?: boolean
  /**
   * 已选商品件数
   * @default 0
   */
  checkedCount?: number
  /**
   * 合计金额
   * @default 0
   */
  totalPrice?: number | string
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 是否编辑（管理）模式：右侧显示删除按钮
   * @default false
   */
  isEdit?: boolean
  /**
   * 结算按钮文案（空则使用内置文案）
   * @default ''
   */
  checkoutText?: string
  /**
   * 删除按钮文案（空则使用内置文案）
   * @default ''
   */
  deleteText?: string
  /**
   * 是否禁用结算/删除
   * @default false
   */
  isDisabled?: boolean
  /**
   * 是否固定在底部
   * @default true
   */
  isFixed?: boolean
  /**
   * 是否适配底部安全区
   * @default true
   */
  isSafeArea?: boolean
  /**
   * 固定定位的层级
   * @default 100
   */
  zIndex?: number
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeCartBarEmits = {
  'update:isCheckedAll': [value: boolean]
  onCheckAll: [value: boolean]
  onCheckout: []
  onDelete: []
}

export interface SeeCartBarExpose {
  /** 合计金额（两位小数字符串） */
  totalText: string
  /** 切换全选 */
  toggleAll: () => void
}
