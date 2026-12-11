/**
 * SeeAnchor 锚点导航
 */

export type AnchorDirection = 'vertical' | 'horizontal'

export interface AnchorItem {
  /** 锚点 id（对应页面元素 id，可带或不带 #） */
  href: string
  /** 显示标题 */
  title: string
  /** 子锚点 */
  children?: AnchorItem[]
}

export interface SeeAnchorProps {
  /**
   * 锚点列表
   * @default []
   */
  items?: AnchorItem[]
  /**
   * 滚动偏移（px），用于固定头
   * @default 0
   */
  offsetTop?: number
  /**
   * 受控当前锚点 href（含或不含 #）
   * @default ''
   */
  modelValue?: string
  /**
   * 外部滚动位置（小程序 scroll-view / 页面透传）
   * @default undefined
   */
  scrollTop?: number
  /**
   * 布局方向
   * @default 'vertical'
   */
  direction?: AnchorDirection
  /**
   * 是否展示左侧指示条
   * @default true
   */
  isShowInk?: boolean
  /**
   * 无障碍标签
   * @default '页面锚点导航'
   */
  ariaLabel?: string
}

export type SeeAnchorEmits = {
  'update:modelValue': [href: string]
  /** 点击锚点 */
  onClick: [payload: { href: string; title: string }]
  /** 当前激活锚点变化 */
  onChange: [href: string]
}

export type SeeAnchorExpose = {
  /** 滚动到指定锚点 */
  scrollTo: (href: string) => void
}
