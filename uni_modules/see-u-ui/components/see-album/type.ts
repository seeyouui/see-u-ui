/**
 * SeeAlbum 相册
 */

export type AlbumFit = 'aspectFill' | 'aspectFit' | 'widthFix' | 'heightFix' | 'scaleToFill'

export interface SeeAlbumProps {
  /**
   * 图片 URL 列表
   * @default []
   */
  urls?: string[]
  /**
   * 每行最多展示张数（1-5）
   * @default 3
   */
  column?: number
  /**
   * 最多展示张数，超出显示 +N；0 表示不限制
   * @default 0
   */
  maxCount?: number
  /**
   * 单图时边长（仅 urls.length===1）
   * @default '360rpx'
   */
  singleSize?: string
  /**
   * 多图时每格边长；空则按列数自适应撑满
   * @default ''
   */
  multipleSize?: string
  /**
   * 图片间距
   * @default '8rpx'
   */
  space?: string
  /**
   * 图片裁剪模式
   * @default 'aspectFill'
   */
  fit?: AlbumFit
  /**
   * 点击是否打开全屏预览
   * @default true
   */
  isPreview?: boolean
  /**
   * 圆角
   * @default '8rpx'
   */
  radius?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeAlbumEmits = {
  /** 点击某张图片（预览前也会触发） */
  onClick: [payload: { index: number; url: string }]
  /** 打开预览 */
  onPreviewOpen: [index: number]
  /** 关闭预览 */
  onPreviewClose: []
}
