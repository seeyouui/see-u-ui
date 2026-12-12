/**
 * SeeBarcode 条形码
 */

export type BarcodeFormat = 'code128'

export interface SeeBarcodeProps {
  /**
   * 条码内容（Code128B：ASCII 32-126）
   * @default ''
   */
  value?: string
  /**
   * 编码格式
   * @default 'code128'
   */
  format?: BarcodeFormat
  /**
   * 宽度（px 数字或带单位字符串）
   * @default 240
   */
  width?: number | string
  /**
   * 条码图形高度（不含文字）
   * @default 80
   */
  height?: number | string
  /**
   * 前景色
   * @default '#000000'
   */
  color?: string
  /**
   * 背景色
   * @default '#ffffff'
   */
  backgroundColor?: string
  /**
   * 两侧静区模块数
   * @default 10
   */
  quietZone?: number
  /**
   * 是否显示可读文字
   * @default true
   */
  isShowText?: boolean
  /**
   * 是否显示边框
   * @default false
   */
  isBordered?: boolean
  /**
   * 无障碍标签
   * @default '条形码'
   */
  ariaLabel?: string
}

export type SeeBarcodeEmits = {
  /** 点击条码 */
  onClick: []
  /** 编码失败 */
  onError: [error: Error]
}
