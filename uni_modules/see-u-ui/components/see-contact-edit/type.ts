/**
 * SeeContactEdit 联系人编辑
 */

export interface ContactEditInfo {
  id?: string | number
  name?: string
  tel?: string
  isDefault?: boolean
}

export interface SeeContactEditProps {
  /**
   * 联系人信息（v-model）
   * @default {}
   */
  modelValue?: ContactEditInfo
  /**
   * 是否显示设为默认
   * @default true
   */
  isShowSetDefault?: boolean
  /**
   * 是否显示删除按钮
   * @default false
   */
  isShowDelete?: boolean
  /**
   * 保存按钮文案
   * @default '保存'
   */
  saveButtonText?: string
  /**
   * 删除按钮文案
   * @default '删除'
   */
  deleteButtonText?: string
  /**
   * 姓名占位
   * @default '姓名'
   */
  namePlaceholder?: string
  /**
   * 电话占位
   * @default '电话'
   */
  telPlaceholder?: string
  /**
   * 默认开关文案
   * @default '设为默认联系人'
   */
  defaultSwitchLabel?: string
  /**
   * 是否禁用保存
   * @default false
   */
  isDisableSave?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeContactEditEmits = {
  'update:modelValue': [value: ContactEditInfo]
  onChange: [value: ContactEditInfo]
  onSave: [value: ContactEditInfo]
  onDelete: [value: ContactEditInfo]
  onValidateError: [message: string]
}
