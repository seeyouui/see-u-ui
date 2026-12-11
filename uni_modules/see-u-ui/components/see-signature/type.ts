/**
 * SeeSignature 签名板
 */
export interface SeeSignatureProps {
  /**
   * 画布宽度（CSS 长度）
   * @default '100%'
   */
  width?: string
  /**
   * 画布高度（CSS 长度）
   * @default '400rpx'
   */
  height?: string
  /**
   * 笔触颜色
   * @default 'var(--see-text-color, #323233)'
   */
  penColor?: string
  /**
   * 笔触宽度（px）
   * @default 3
   */
  penWidth?: number
  /**
   * 背景色
   * @default 'var(--see-bg-color, #ffffff)'
   */
  backgroundColor?: string
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 导出图片类型
   * @default 'png'
   */
  exportType?: 'png' | 'jpg'
  /**
   * 提示文案（空板时）
   * @default ''
   */
  placeholder?: string
}

export type SeeSignatureEmits = {
  onStart: []
  onEnd: []
  onClear: []
  onChange: [hasContent: boolean]
}

export type SeeSignatureExpose = {
  clear: () => void
  isEmpty: () => boolean
  /**
   * 导出图片：H5 返回 dataURL；小程序/App 走 canvasToTempFilePath，返回临时路径（失败为空串）
   */
  toDataURL: () => Promise<string>
  /**
   * 仅小程序/App：uni.canvasToTempFilePath 临时路径；H5 返回空串
   */
  toTempFilePath: () => Promise<string>
}
