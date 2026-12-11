/**
 * SeeQrcode 二维码
 */

export type QrcodeErrorLevel = 'L' | 'M' | 'Q' | 'H'

export interface SeeQrcodeProps {
  /**
   * 二维码内容（文本 / URL 等）
   * @default ''
   */
  value?: string
  /**
   * 尺寸（px 数字或带单位字符串）
   * @default 160
   */
  size?: number | string
  /**
   * 前景色（深色模块）
   * @default '#000000'
   */
  color?: string
  /**
   * 背景色
   * @default '#ffffff'
   */
  backgroundColor?: string
  /**
   * 纠错级别 L/M/Q/H
   * @default 'M'
   */
  errorLevel?: QrcodeErrorLevel
  /**
   * 静区（模块边距）
   * @default 2
   */
  margin?: number
  /**
   * 是否显示边框
   * @default false
   */
  isBordered?: boolean
  /**
   * 中心图标地址（可选）
   */
  icon?: string
  /**
   * 中心图标尺寸
   * @default 40
   */
  iconSize?: number | string
  /**
   * 无障碍标签
   * @default '二维码'
   */
  ariaLabel?: string
}

export type SeeQrcodeEmits = {
  /** 点击二维码 */
  onClick: []
}
