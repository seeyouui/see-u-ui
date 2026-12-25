/**
 * SeeContactList 联系人列表
 */
export interface ContactListItem {
  /** 唯一标识 */
  id: string | number
  /** 姓名 */
  name: string
  /** 电话 */
  tel: string
  /** 是否默认 */
  isDefault?: boolean
  /** 是否禁用 */
  isDisabled?: boolean
  /** 扩展字段 */
  [key: string]: unknown
}

export interface SeeContactListProps {
  /**
   * 当前选中联系人 id（v-model）
   * @default ''
   */
  modelValue?: string | number
  /**
   * 联系人列表
   * @default []
   */
  list?: ContactListItem[]
  /**
   * 默认标签文案
   * @default '默认'
   */
  defaultTagText?: string
  /**
   * 底部新增按钮文案
   * @default '新建联系人'
   */
  addText?: string
  /**
   * 是否显示底部新增按钮
   * @default true
   */
  isShowAddButton?: boolean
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

export type SeeContactListEmits = {
  'update:modelValue': [value: string | number]
  /** 选中联系人 */
  onSelect: [item: ContactListItem, index: number]
  /** 点击新增 */
  onAdd: []
  /** 点击编辑 */
  onEdit: [item: ContactListItem, index: number]
  /** 点击整行 */
  onClickItem: [item: ContactListItem, index: number]
}
