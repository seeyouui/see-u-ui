/** SeeFlashSale 状态 */
export type FlashSaleStatus = 'upcoming' | 'ongoing' | 'soldout' | 'ended'

export interface SeeFlashSaleProps {
  /**
   * 商品标题
   * @default ''
   */
  title?: string
  /**
   * 商品图片地址
   * @default ''
   */
  image?: string
  /**
   * 秒杀价
   * @default 0
   */
  price?: number
  /**
   * 原价（不传或为 0 则不显示）
   * @default 0
   */
  originPrice?: number
  /**
   * 货币符号
   * @default '¥'
   */
  currency?: string
  /**
   * 小数位数
   * @default 2
   */
  decimals?: number
  /**
   * 已抢数量
   * @default 0
   */
  sold?: number
  /**
   * 总库存
   * @default 0
   */
  total?: number
  /**
   * 倒计时或时间提示文案（如 距结束 01:23:45）
   * @default ''
   */
  timeText?: string
  /**
   * 状态
   * @default 'ongoing'
   */
  status?: FlashSaleStatus
  /**
   * 按钮文案（空则按状态使用内置文案）
   * @default ''
   */
  buttonText?: string
  /**
   * 是否显示抢购进度
   * @default true
   */
  isShowProgress?: boolean
  /**
   * 是否禁用点击与按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeFlashSaleEmits = {
  onClick: []
  onBuy: []
}

export interface SeeFlashSaleExpose {
  /** 当前状态（非法值回退为 ongoing） */
  status: FlashSaleStatus
  /** 已抢百分比（0 到 100 的整数） */
  percent: number
  /** 格式化后的秒杀价（含货币符号） */
  formattedPrice: string
}
