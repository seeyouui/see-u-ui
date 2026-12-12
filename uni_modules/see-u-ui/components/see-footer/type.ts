/**
 * SeeFooter 页脚
 */
export interface FooterLink {
  /** 链接文案 */
  text: string
  /** 跳转地址（http/https 或站内路径） */
  url?: string
  /** 是否禁用 */
  isDisabled?: boolean
}

export interface SeeFooterProps {
  /**
   * 链接列表
   * @default []
   */
  links?: FooterLink[]
  /**
   * 版权文案
   * @default ''
   */
  copyright?: string
  /**
   * 补充说明（如备案号）
   * @default ''
   */
  extra?: string
  /**
   * 链接分隔符
   * @default '|'
   */
  separator?: string
  /**
   * 是否固定在底部
   * @default false
   */
  isFixed?: boolean
  /**
   * 是否适配底部安全区
   * @default true
   */
  isSafeArea?: boolean
  /**
   * 背景色
   * @default 'transparent'
   */
  background?: string
  /**
   * 文字颜色
   * @default 'var(--see-tips-color)'
   */
  textColor?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeFooterEmits = {
  /** 点击链接 */
  onClickLink: [link: FooterLink, index: number]
}
