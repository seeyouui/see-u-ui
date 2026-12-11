/**
 * SeeFixedNav 悬浮导航
 */

export type FixedNavPosition = 'left' | 'right'

export interface FixedNavItem {
  /** 唯一标识 */
  id: string | number
  /** 文案 */
  text: string
  /**
   * 图标：图片 URL、emoji 或 Unicode 字符
   * @default ''
   */
  icon?: string
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
}

export interface SeeFixedNavProps {
  /**
   * 是否展开（v-model:show）
   * @default false
   */
  show?: boolean
  /**
   * 导航项列表
   * @default []
   */
  list?: FixedNavItem[]
  /**
   * 贴边方向
   * @default 'right'
   */
  position?: FixedNavPosition
  /**
   * 距顶部距离（支持 px 数字或 CSS 长度）；与 offsetBottom 互斥优先 top
   * @default 'auto'
   */
  offsetTop?: number | string
  /**
   * 距底部距离
   * @default '40%'
   */
  offsetBottom?: number | string
  /**
   * 展开态按钮文案
   * @default '收起导航'
   */
  activeText?: string
  /**
   * 收起态按钮文案
   * @default '快速导航'
   */
  inactiveText?: string
  /**
   * 展开时是否显示遮罩
   * @default true
   */
  isOverlay?: boolean
  /**
   * 点击遮罩是否收起
   * @default true
   */
  isCloseOnClickOverlay?: boolean
  /**
   * 选中后是否自动收起
   * @default true
   */
  isCloseOnSelect?: boolean
  /**
   * 导航条背景色
   * @default 'var(--see-bg-color-secondary, #fff)'
   */
  bgColor?: string
  /**
   * 展开按钮/选中强调色
   * @default 'var(--see-primary, #3c9cff)'
   */
  activeColor?: string
  /**
   * 文字颜色
   * @default 'var(--see-main-color, #303133)'
   */
  color?: string
  /**
   * 层级
   * @default 1100
   */
  zIndex?: number
  /**
   * 无障碍标签（整组）
   * @default '悬浮导航'
   */
  ariaLabel?: string
}

export type SeeFixedNavEmits = {
  'update:show': [value: boolean]
  /** 展开/收起变化 */
  onChange: [show: boolean]
  /** 选中导航项 */
  onSelect: [payload: { item: FixedNavItem; index: number }]
  /** 点击遮罩 */
  onClickOverlay: []
}
