/**
 * SeeFab 悬浮按钮
 */
export type FabType = 'primary' | 'success' | 'warning' | 'error' | 'info'

export type FabSize = 'small' | 'middle' | 'large'

export type FabShape = 'circle' | 'square'

export type FabPosition = 'right-bottom' | 'left-bottom' | 'right-top' | 'left-top'

export type FabDragAxis = 'x' | 'y' | 'both'

export interface SeeFabDragOffset {
  left: number
  top: number
  right: number
  bottom: number
}

export interface SeeFabProps {
  /**
   * 预设贴边位置（与 right/bottom/left/top 叠加，未显式传偏移时使用默认间距）
   * @default 'right-bottom'
   */
  position?: FabPosition
  /**
   * 距右边距离（px）；传了则覆盖 position 右侧默认值
   */
  right?: number
  /**
   * 距底部距离（px）
   */
  bottom?: number
  /**
   * 距左边距离（px）
   */
  left?: number
  /**
   * 距顶部距离（px）
   */
  top?: number
  /**
   * 图标（Unicode / emoji / 文字）
   * @default '+'
   */
  icon?: string
  /**
   * 可选文字（与图标并排；空则只显示图标）
   * @default ''
   */
  text?: string
  /**
   * 主题类型
   * @default 'primary'
   */
  type?: FabType
  /**
   * 尺寸
   * @default 'middle'
   */
  size?: FabSize
  /**
   * 形状
   * @default 'circle'
   */
  shape?: FabShape
  /**
   * 层级
   * @default 999
   */
  zIndex?: number
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 是否可拖拽
   * @default false
   */
  isDraggable?: boolean
  /**
   * 拖拽轴向
   * @default 'both'
   */
  dragAxis?: FabDragAxis
  /**
   * 拖拽结束后是否吸边
   * @default true
   */
  isMagnet?: boolean
  /**
   * 吸边时与屏幕边缘的间距（px）
   * @default 16
   */
  magnetGap?: number
  /**
   * 自定义背景色（覆盖 type）
   */
  bgColor?: string
  /**
   * 自定义前景色
   */
  color?: string
  /**
   * 无障碍标签（默认取 text 或「悬浮按钮」）
   */
  ariaLabel?: string
  /**
   * 是否使用自定义插槽（隐藏默认图标/文字）
   * @default false
   */
  isCustom?: boolean
}

export type SeeFabEmits = {
  /** 点击 */
  onClick: []
  /** 拖拽结束（含吸边后的位置） */
  onDragEnd: [offset: SeeFabDragOffset]
}
