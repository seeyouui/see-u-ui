/**
 * SeeDrawer 抽屉
 */
export type DrawerPlacement = 'left' | 'right'

export interface SeeDrawerProps {
  /**
   * 是否显示（v-model:show）
   * @default false
   */
  show?: boolean
  /**
   * 抽屉打开方向
   * @default 'left'
   */
  placement?: DrawerPlacement
  /**
   * 抽屉宽度（仅 left/right）
   * @default '70%'
   */
  size?: string | number
  /**
   * 标题文字（也可用 title / header 插槽）
   * @default ''
   */
  title?: string
  /**
   * 是否显示标题栏（有 title / header 插槽时也会显示）
   * @default false
   */
  isShowHeader?: boolean
  /**
   * 是否显示关闭按钮
   * @default true
   */
  isShowCloseBtn?: boolean
  /**
   * 是否显示遮罩
   * @default true
   */
  isOverlay?: boolean
  /**
   * 点击遮罩是否关闭
   * @default true
   */
  isCloseOnClickOverlay?: boolean
  /**
   * 是否锁定背景滚动
   * @default true
   */
  isLockScroll?: boolean
  /**
   * 是否适配安全区（底部）
   * @default true
   */
  isSafeArea?: boolean
  /**
   * z-index
   * @default 1000
   */
  zIndex?: number
  /**
   * 动画时长(ms)
   * @default 300
   */
  duration?: number
  /**
   * 关闭前钩子，返回 false 可阻止关闭
   * @default null
   */
  beforeClose?: (() => boolean | Promise<boolean>) | null
  /**
   * 对话框无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeDrawerEmits = {
  /** v-model:show */
  'update:show': [value: boolean]
  /** 打开时触发 */
  onOpen: []
  /** 打开动画结束 */
  onOpened: []
  /** 关闭时触发 */
  onClose: []
  /** 关闭动画结束 */
  onClosed: []
  /** 点击遮罩 */
  onClickOverlay: []
  /** 点击关闭按钮 */
  onClickClose: []
}

export interface SeeDrawerExpose {
  /** 打开抽屉 */
  open: () => void
  /** 关闭抽屉 */
  close: () => void
}
