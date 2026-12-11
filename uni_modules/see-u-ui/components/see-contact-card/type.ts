/**
 * SeeContactCard 联系人卡片
 */
export type ContactCardType = 'add' | 'edit'

export interface SeeContactCardProps {
  /**
   * 卡片类型：add 添加态 / edit 展示已选联系人
   * @default 'add'
   */
  type?: ContactCardType
  /**
   * 联系人姓名（type=edit）
   * @default ''
   */
  name?: string
  /**
   * 联系人电话（type=edit）
   * @default ''
   */
  tel?: string
  /**
   * 添加态文案
   * @default '添加联系人'
   */
  addText?: string
  /**
   * 是否可点击（显示右侧箭头）
   * @default true
   */
  editable?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeContactCardEmits = {
  /** 点击卡片 */
  onClick: []
}
