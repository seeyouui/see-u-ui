/**
 * SeeMarquee 跑马灯
 */
export type MarqueeDirection = 'left' | 'right' | 'up' | 'down'

/**
 * SeeMarquee 组件属性
 */
export interface SeeMarqueeProps {
  /**
   * 纯文本内容（也可用默认插槽自定义）
   * @default ''
   */
  text?: string
  /**
   * 滚动方向
   * @default 'left'
   */
  direction?: MarqueeDirection
  /**
   * 滚动速度（px/s）
   * @default 50
   */
  speed?: number
  /**
   * 开始滚动前延迟（ms）
   * @default 0
   */
  delay?: number
  /**
   * 两段内容间距
   * @default 24
   */
  gap?: number | string
  /**
   * 垂直方向时的容器高度
   * @default 40
   */
  height?: number | string
  /**
   * 是否循环滚动
   * @default true
   */
  isLoop?: boolean
  /**
   * 受控暂停
   * @default false
   */
  isPaused?: boolean
  /**
   * 触摸时暂停
   * @default true
   */
  isPauseOnTouch?: boolean
  /**
   * 内容不足一屏时是否仍滚动
   * @default false
   */
  isForceScroll?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeMarqueeEmits = {
  /** 点击跑马灯 */
  onClick: []
}

export interface SeeMarqueeExpose {
  play: () => void
  pause: () => void
  reset: () => void
}
