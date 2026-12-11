/**
 * SeeBarrage 弹幕
 */
export interface BarrageItem {
  /** 唯一 id，不传则自动生成 */
  id?: string | number
  /** 弹幕文案 */
  text: string
  /** 颜色 */
  color?: string
  /** 速度倍率（越大越快） */
  speed?: number
}

export interface SeeBarrageProps {
  /**
   * 弹幕列表（也可通过 add 方法动态添加）
   * @default []
   */
  list?: BarrageItem[]
  /**
   * 弹幕通道数（行数）
   * @default 4
   */
  rows?: number
  /**
   * 容器高度（rpx）
   * @default 240
   */
  height?: number
  /**
   * 基础时长（毫秒，实际时长会除以 speed）
   * @default 8000
   */
  duration?: number
  /**
   * 是否自动播放 list
   * @default true
   */
  autoPlay?: boolean
  /**
   * 是否暂停
   * @default false
   */
  isPaused?: boolean
  /**
   * 字号（rpx）
   * @default 28
   */
  fontSize?: number
  /**
   * 默认颜色
   * @default ''
   */
  color?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeBarrageEmits = {
  /** 某条弹幕结束 */
  onEnd: [item: BarrageItem]
}
