/** SeeAssetCard 状态 */
export type AssetCardStatus = 'inUse' | 'idle' | 'maintenance' | 'lentOut' | 'scrapped'

export interface SeeAssetCardProps {
  /**
   * 资产名称
   * @default ''
   */
  name?: string
  /**
   * 资产编码（为空时不显示）
   * @default ''
   */
  assetCode?: string
  /**
   * 资产分类（为空时不显示）
   * @default ''
   */
  category?: string
  /**
   * 型号/规格（为空时不显示）
   * @default ''
   */
  model?: string
  /**
   * 保管人（为空时不显示）
   * @default ''
   */
  custodian?: string
  /**
   * 所属部门（为空时不显示）
   * @default ''
   */
  department?: string
  /**
   * 存放位置（为空时不显示）
   * @default ''
   */
  location?: string
  /**
   * 购置日期文案（为空时不显示）
   * @default ''
   */
  purchaseDate?: string
  /**
   * 资产价值（数字或数字字符串按千分位与两位小数格式化并加货币符号；其他字符串原样显示；为空时不显示）
   * @default ''
   */
  value?: string | number
  /**
   * 货币符号（仅在资产价值为数字或数字字符串时显示在前面）
   * @default '¥'
   */
  currency?: string
  /**
   * 状态（非法值回退为 inUse）
   * @default 'inUse'
   */
  status?: AssetCardStatus
  /**
   * 自定义领用按钮文案（空则使用内置文案）
   * @default ''
   */
  claimText?: string
  /**
   * 自定义借用按钮文案（空则使用内置文案）
   * @default ''
   */
  borrowText?: string
  /**
   * 自定义归还按钮文案（空则使用内置文案）
   * @default ''
   */
  returnText?: string
  /**
   * 自定义报修按钮文案（空则使用内置文案）
   * @default ''
   */
  repairText?: string
  /**
   * 自定义查看详情按钮文案（空则使用内置文案）
   * @default ''
   */
  detailText?: string
  /**
   * 自定义复制按钮文案（空则使用内置文案）
   * @default ''
   */
  copyText?: string
  /**
   * 是否显示复制资产编码按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（闲置为借用与领用，使用中/已借出为报修与归还，维修中/已报废为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“资产”、资产名称、资产编码与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeAssetCardEmits = {
  onClick: []
  onClaim: []
  onBorrow: []
  onReturn: [status: AssetCardStatus]
  onRepair: [status: AssetCardStatus]
  onDetail: [status: AssetCardStatus]
  onCopy: [assetCode: string]
}

export interface SeeAssetCardExpose {
  /** 当前状态（非法值回退为 inUse） */
  status: AssetCardStatus
  /** 领用（仅 idle 状态且未禁用时触发 onClaim） */
  claim: () => void
  /** 借用（仅 idle 状态且未禁用时触发 onBorrow） */
  borrow: () => void
  /** 归还（仅 inUse/lentOut 状态且未禁用时触发 onReturn） */
  returnAsset: () => void
  /** 报修（仅 inUse/lentOut 状态且未禁用时触发 onRepair） */
  repair: () => void
  /** 复制资产编码 */
  copy: () => void
}
