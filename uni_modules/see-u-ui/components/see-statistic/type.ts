/**
 * SeeStatistic 统计数值
 */

export type StatisticSize = 'small' | 'default' | 'large'
export type StatisticTrend = 'up' | 'down' | 'none'

export interface SeeStatisticProps {
  /**
   * 标题
   * @default ''
   */
  title?: string
  /**
   * 统计数值
   * @default 0
   */
  value?: number | string
  /**
   * 小数精度
   * @default 0
   */
  precision?: number
  /**
   * 前缀
   * @default ''
   */
  prefix?: string
  /**
   * 后缀
   * @default ''
   */
  suffix?: string
  /**
   * 千分位分隔符（空字符串则不分组）
   * @default ','
   */
  groupSeparator?: string
  /**
   * 小数点字符
   * @default '.'
   */
  decimalSeparator?: string
  /**
   * 是否启用数字滚动动画
   * @default false
   */
  isAnimate?: boolean
  /**
   * 动画起始值
   * @default 0
   */
  startValue?: number
  /**
   * 动画时长（毫秒）
   * @default 2000
   */
  duration?: number
  /**
   * 趋势方向
   * @default 'none'
   */
  trend?: StatisticTrend
  /**
   * 趋势文案（如涨跌幅）
   * @default ''
   */
  trendText?: string
  /**
   * 描述文案（展示在数值下方）
   * @default ''
   */
  description?: string
  /**
   * 尺寸
   * @default 'default'
   */
  size?: StatisticSize
  /**
   * 数值颜色
   * @default 'var(--see-text-color, #303133)'
   */
  valueColor?: string
  /**
   * 标题颜色
   * @default 'var(--see-tips-color, #909399)'
   */
  titleColor?: string
  /**
   * 对齐方式
   * @default 'left'
   */
  align?: 'left' | 'center' | 'right'
  /**
   * 无障碍标签（空则自动生成）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeStatisticEmits = {
  /** 点击整块统计区域 */
  onClick: [payload: { value: number }]
  /** 动画开始 */
  onStart: []
  /** 动画结束 */
  onFinish: []
}

export type SeeStatisticExpose = {
  /** 重新播放动画（仅 isAnimate 时有效） */
  restart: () => void
}
