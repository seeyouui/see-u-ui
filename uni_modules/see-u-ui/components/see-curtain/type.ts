/**
 * SeeCurtain 幕帘 / 活动弹窗
 */
export type CurtainClosePosition = 'inset' | 'top' | 'bottom' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

export interface SeeCurtainProps {
  /**
   * 是否显示（v-model:show）
   * @default false
   */
  show?: boolean
  /**
   * 图片地址（也可用默认插槽自定义内容）
   * @default ''
   */
  src?: string
  /**
   * 幕帘内容宽度
   * @default '560rpx'
   */
  width?: string
  /**
   * 图片裁剪模式
   * @default 'widthFix'
   */
  mode?: string
  /**
   * 图片圆角
   * @default '16rpx'
   */
  radius?: string
  /**
   * 点击图片跳转链接（http/https 打开；其它路径走 uni.navigateTo）
   * @default ''
   */
  to?: string
  /**
   * 关闭按钮位置
   * @default 'bottom'
   */
  closePosition?: CurtainClosePosition
  /**
   * 是否显示关闭按钮
   * @default true
   */
  isShowCloseBtn?: boolean
  /**
   * 点击遮罩是否关闭
   * @default false
   */
  isCloseOnClickOverlay?: boolean
  /**
   * 点击图片是否关闭
   * @default false
   */
  isCloseOnClickImage?: boolean
  /**
   * 是否锁定背景滚动
   * @default true
   */
  isLockScroll?: boolean
  /**
   * 遮罩背景色
   * @default 'var(--see-overlay-bg)'
   */
  overlayBackground?: string
  /**
   * z-index
   * @default 2000
   */
  zIndex?: number
  /**
   * 动画时长 ms
   * @default 300
   */
  duration?: number
  /**
   * 关闭按钮无障碍标签
   * @default '关闭'
   */
  closeAriaLabel?: string
  /**
   * 对话框无障碍标签
   * @default '活动弹窗'
   */
  ariaLabel?: string
}

export type SeeCurtainEmits = {
  'update:show': [value: boolean]
  /** 打开时触发 */
  onOpen: []
  /** 关闭时触发 */
  onClose: []
  /** 点击图片/默认内容时触发 */
  onClick: []
  /** 点击关闭按钮时触发 */
  onClickClose: []
  /** 图片加载成功 */
  onLoad: [event: unknown]
  /** 图片加载失败 */
  onError: [event: unknown]
}
