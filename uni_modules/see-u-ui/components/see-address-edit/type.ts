/**
 * SeeAddressEdit 地址编辑
 */

/** 地址编辑表单数据 */
export interface AddressEditInfo {
  /** 地址 id（编辑时） */
  id?: string | number
  /** 收货人 */
  name?: string
  /** 手机号 */
  tel?: string
  /** 地区码路径（省市区） */
  areaCode?: (string | number)[]
  /** 省 */
  province?: string
  /** 市 */
  city?: string
  /** 区/县 */
  county?: string
  /** 地区展示文案 */
  areaText?: string
  /** 详细地址 */
  addressDetail?: string
  /** 邮政编码 */
  postalCode?: string
  /** 是否默认地址 */
  isDefault?: boolean
}

export interface SeeAddressEditProps {
  /**
   * 地址信息（v-model）
   * @default {}
   */
  modelValue?: AddressEditInfo
  /**
   * 是否显示地区选择行
   * @default true
   */
  isShowArea?: boolean
  /**
   * 是否显示详细地址
   * @default true
   */
  isShowDetail?: boolean
  /**
   * 是否显示邮政编码
   * @default false
   */
  isShowPostal?: boolean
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
   * 收货人占位
   * @default '收货人姓名'
   */
  namePlaceholder?: string
  /**
   * 手机号占位
   * @default '收货人手机号'
   */
  telPlaceholder?: string
  /**
   * 地区占位
   * @default '选择省 / 市 / 区'
   */
  areaPlaceholder?: string
  /**
   * 详细地址占位
   * @default '街道门牌、楼层房间号等信息'
   */
  detailPlaceholder?: string
  /**
   * 邮编占位
   * @default '邮政编码'
   */
  postalPlaceholder?: string
  /**
   * 默认地址开关文案
   * @default '设为默认收货地址'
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

export type SeeAddressEditEmits = {
  'update:modelValue': [value: AddressEditInfo]
  /** 字段变化 */
  onChange: [value: AddressEditInfo]
  /** 点击保存（校验通过后） */
  onSave: [value: AddressEditInfo]
  /** 点击删除 */
  onDelete: [value: AddressEditInfo]
  /** 点击地区行（由外部打开 Area 选择器） */
  onClickArea: [value: AddressEditInfo]
  /** 校验失败 */
  onValidateError: [message: string]
}
