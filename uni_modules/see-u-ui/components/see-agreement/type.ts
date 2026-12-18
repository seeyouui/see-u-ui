/** SeeAgreement 协议链接 */
export interface AgreementLink {
  /** 链接文案 */
  text: string
  /** 自定义标识（如跳转路径） */
  value?: string
  [key: string]: unknown
}

export interface SeeAgreementProps {
  /**
   * 是否已勾选（v-model）
   * @default false
   */
  modelValue?: boolean
  /**
   * 前缀文案（空则使用内置「我已阅读并同意」）
   * @default ''
   */
  prefix?: string
  /**
   * 协议链接列表
   * @default []
   */
  links?: AgreementLink[]
  /**
   * 链接之间的分隔符（空则使用内置「、」）
   * @default ''
   */
  separator?: string
  /**
   * 后缀文案
   * @default ''
   */
  suffix?: string
  /**
   * 勾选颜色
   * @default ''
   */
  checkedColor?: string
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeAgreementEmits = {
  'update:modelValue': [value: boolean]
  onChange: [value: boolean]
  onLinkClick: [link: AgreementLink, index: number]
}

export interface SeeAgreementExpose {
  /** 切换勾选状态 */
  toggle: () => void
  /** 抖动提示（未勾选时调用） */
  shake: () => void
}
