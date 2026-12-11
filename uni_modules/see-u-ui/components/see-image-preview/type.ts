/**
 * SeeImagePreview 图片预览
 */
export interface SeeImagePreviewProps {
  /**
   * 是否显示（v-model:show）
   * @default false
   */
  show?: boolean
  /**
   * 图片 URL 列表
   * @default []
   */
  images?: string[]
  /**
   * 起始位置（从 0 开始）
   * @default 0
   */
  startPosition?: number
  /**
   * 是否显示页码指示器
   * @default true
   */
  isShowIndex?: boolean
  /**
   * 是否显示关闭按钮
   * @default true
   */
  isShowCloseBtn?: boolean
  /**
   * 点击图片是否关闭
   * @default true
   */
  isCloseOnClickImage?: boolean
  /**
   * 点击遮罩是否关闭
   * @default true
   */
  isCloseOnClickOverlay?: boolean
  /**
   * 是否循环播放
   * @default true
   */
  isLoop?: boolean
  /**
   * 遮罩背景色
   * @default 'rgba(0, 0, 0, 0.9)'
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
   * 是否锁定背景滚动
   * @default true
   */
  isLockScroll?: boolean
  /**
   * 图片裁剪模式
   * @default 'aspectFit'
   */
  mode?: string
  /**
   * 是否允许双击/捏合缩放
   * @default true
   */
  isZoomable?: boolean
  /**
   * 最大缩放倍数
   * @default 3
   */
  maxZoom?: number
  /**
   * 双击目标缩放倍数
   * @default 2
   */
  doubleTapZoom?: number
  /**
   * 无障碍标签
   * @default '图片预览'
   */
  ariaLabel?: string
}

export type SeeImagePreviewEmits = {
  onChange: [index: number]
  onClose: []
  onOpen: []
  onScale: [scale: number]
  'update:show': [value: boolean]
}
