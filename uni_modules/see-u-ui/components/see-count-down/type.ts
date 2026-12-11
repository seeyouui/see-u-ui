import type { CountdownTimeData } from '../../utils/hooks/useCountdown'

export interface SeeCountDownProps {
  /**
   * 倒计时时长（毫秒）
   * @default 0
   */
  time?: number
  /**
   * 自定义格式（DD/HH/mm/ss/SSS）
   * @default ''
   */
  format?: string
  /**
   * 是否自动开始
   * @default true
   */
  autoStart?: boolean
  /**
   * 毫秒级精度
   * @default false
   */
  millisecond?: boolean
  /**
   * 刷新间隔（毫秒），0 表示按 millisecond 自动选择
   * @default 0
   */
  interval?: number
  /**
   * 服务端当前时间戳
   */
  serverTime?: number
  /**
   * 结束时间戳（与 serverTime 配合）
   */
  endTime?: number
  /**
   * 分隔符（未设置 format 时）
   * @default ':'
   */
  separator?: string
  /**
   * 是否显示天数
   * @default false
   */
  showDays?: boolean
  /**
   * 是否补零
   * @default true
   */
  zeroPad?: boolean
  /**
   * 文字颜色
   * @default 'var(--see-text-color, #303133)'
   */
  textColor?: string
  /**
   * 字号
   * @default '28rpx'
   */
  fontSize?: string
  /**
   * 块级显示
   * @default false
   */
  block?: boolean
  /**
   * 无障碍标签（空则使用格式化后的倒计时文本）
   * @default ''
   */
  ariaLabel?: string
  /**
   * aria-live：倒计时过程建议 off，结束可读 polite
   * @default 'off'
   */
  ariaLive?: 'off' | 'polite' | 'assertive'
}

export type SeeCountDownTimeData = CountdownTimeData
