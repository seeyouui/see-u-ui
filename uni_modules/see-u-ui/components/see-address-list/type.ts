/**
 * SeeAddressList 地址列表
 */
export interface AddressListItem {
  /** 唯一标识 */
  id: string | number
  /** 收货人 */
  name: string
  /** 电话 */
  tel: string
  /** 详细地址 */
  address: string
  /** 是否默认地址 */
  isDefault?: boolean
  /** 是否禁用（如超出配送范围） */
  isDisabled?: boolean
  /** 扩展字段 */
  [key: string]: unknown
}

export interface SeeAddressListProps {
  /**
   * 当前选中地址 id（v-model）
   * @default ''
   */
  modelValue?: string | number
  /**
   * 地址列表
   * @default []
   */
  list?: AddressListItem[]
  /**
   * 不可配送地址列表
   * @default []
   */
  disabledList?: AddressListItem[]
  /**
   * 不可配送区标题
   * @default '以下地址超出配送范围'
   */
  disabledText?: string
  /**
   * 默认地址标签文案
   * @default '默认'
   */
  defaultTagText?: string
  /**
   * 底部新增按钮文案
   * @default '新增地址'
   */
  addButtonText?: string
  /**
   * 是否显示底部新增按钮
   * @default true
   */
  isShowAddButton?: boolean
  /**
   * 是否可切换选中
   * @default true
   */
  isSwitchable?: boolean
  /**
   * 选中色
   * @default ''
   */
  checkedColor?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeAddressListEmits = {
  'update:modelValue': [value: string | number]
  /** 选中地址变化 */
  onSelect: [item: AddressListItem, index: number]
  /** 点击新增 */
  onAdd: []
  /** 点击编辑 */
  onEdit: [item: AddressListItem, index: number]
  /** 点击整行（含禁用项） */
  onClickItem: [item: AddressListItem, index: number]
}
