/**
 * SeeImgCropper 图片裁剪
 */

export interface ImgCropperResult {
  /**
   * H5 返回 data URL；小程序等端可能为空串
   */
  dataURL: string
  /**
   * uni.canvasToTempFilePath 临时路径（可用时）；H5 可能为空串
   */
  tempFilePath: string
  /**
   * 输出宽度（px）
   */
  width: number
  /**
   * 输出高度（px）
   */
  height: number
}

export interface SeeImgCropperProps {
  /**
   * 是否显示（v-model:show）
   * @default false
   */
  show?: boolean
  /**
   * 待裁剪图片地址（本地临时路径或网络 URL）
   * @default ''
   */
  src?: string
  /**
   * 裁剪框宽高比（宽/高），例如 1 为正方形、16/9 为宽屏
   * @default 1
   */
  aspectRatio?: number
  /**
   * 裁剪框宽度（CSS 长度，高度由 aspectRatio 推导）
   * @default '560rpx'
   */
  cropWidth?: string
  /**
   * 最大缩放倍数（相对铺满裁剪框的基准）
   * @default 3
   */
  maxZoom?: number
  /**
   * 是否显示旋转按钮
   * @default true
   */
  isShowRotate?: boolean
  /**
   * 导出图片类型
   * @default 'png'
   */
  exportType?: 'png' | 'jpg'
  /**
   * JPG 质量 0-1
   * @default 0.92
   */
  quality?: number
  /**
   * 导出宽度（px）；不传则按原图像素裁剪尺寸
   * @default 0
   */
  outputWidth?: number
  /**
   * 取消按钮文案
   * @default '取消'
   */
  cancelText?: string
  /**
   * 确认按钮文案
   * @default '完成'
   */
  confirmText?: string
  /**
   * 顶部标题
   * @default '裁剪'
   */
  title?: string
  /**
   * 遮罩背景
   * @default 'rgba(0, 0, 0, 0.9)'
   */
  overlayBackground?: string
  /**
   * z-index
   * @default 2100
   */
  zIndex?: number
  /**
   * 动画时长 ms
   * @default 280
   */
  duration?: number
  /**
   * 是否锁定背景滚动
   * @default true
   */
  isLockScroll?: boolean
  /**
   * 无障碍标签
   * @default '图片裁剪'
   */
  ariaLabel?: string
}

export type SeeImgCropperEmits = {
  'update:show': [value: boolean]
  /** 确认裁剪 */
  onConfirm: [result: ImgCropperResult]
  /** 取消 */
  onCancel: []
  /** 打开 */
  onOpen: []
  /** 关闭 */
  onClose: []
  /** 加载/导出失败 */
  onError: [message: string]
}

export type SeeImgCropperExpose = {
  /** 以当前视图执行裁剪并返回结果（不自动关闭） */
  crop: () => Promise<ImgCropperResult | null>
}
