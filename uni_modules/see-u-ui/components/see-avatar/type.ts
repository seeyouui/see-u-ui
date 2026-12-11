/**
 * SeeAvatar 头像
 */
export type AvatarSize = 'large' | 'normal' | 'small' | 'mini' | string | number
export type AvatarShape = 'circle' | 'square' | 'round'
export type AvatarFit = 'aspectFill' | 'aspectFit' | 'widthFix' | 'heightFix' | 'scaleToFill'

export interface SeeAvatarProps {
  /**
   * 图片地址
   * @default ''
   */
  src?: string
  /**
   * 尺寸：预设 large/normal/small/mini，或数字(rpx)/CSS 长度
   * @default 'normal'
   */
  size?: AvatarSize
  /**
   * 形状
   * @default 'circle'
   */
  shape?: AvatarShape
  /**
   * 图片裁剪模式
   * @default 'aspectFill'
   */
  fit?: AvatarFit
  /**
   * 无图片时的文字（如姓名首字母）
   * @default ''
   */
  text?: string
  /**
   * 无图片时的图标（Unicode / 图片路径，走 see-icon）
   * @default '👤'
   */
  icon?: string
  /**
   * 文字/图标颜色
   * @default 'var(--see-dark-text, #fff)'
   */
  color?: string
  /**
   * 背景色
   * @default 'var(--see-primary, #3c9cff)'
   */
  bgColor?: string
  /**
   * 图片是否懒加载
   * @default true
   */
  isLazyLoad?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
  /**
   * 自定义根节点 class
   */
  customClass?: string
}

export type SeeAvatarEmits = {
  onClick: []
  onLoad: []
  onError: []
}
