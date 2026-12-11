/**
 * SeeAvatarGroup 头像组
 */
import type { AvatarShape, AvatarSize } from '../see-avatar/type'

export interface AvatarGroupItem {
  src?: string
  text?: string
  icon?: string
  bgColor?: string
  color?: string
}

export interface SeeAvatarGroupProps {
  /**
   * 头像数据（也可用默认插槽自定义）
   * @default []
   */
  avatars?: AvatarGroupItem[]
  /**
   * 最多展示个数（含溢出徽标），超出显示 +N
   * @default 5
   */
  max?: number
  /**
   * 头像尺寸（透传 SeeAvatar）
   * @default 'normal'
   */
  size?: AvatarSize
  /**
   * 形状
   * @default 'circle'
   */
  shape?: AvatarShape
  /**
   * 重叠间距（负值更重叠），单位 rpx；数字按 rpx
   * @default -16
   */
  spacing?: number | string
  /**
   * 头像描边颜色（叠放分隔）
   * @default 'var(--see-bg-color, #fff)'
   */
  borderColor?: string
  /**
   * 描边宽度
   * @default '4rpx'
   */
  borderWidth?: string
  /**
   * 溢出徽标背景
   * @default 'var(--see-tips-color, #969799)'
   */
  overflowBgColor?: string
  /**
   * 溢出徽标文字色
   * @default 'var(--see-dark-text, #fff)'
   */
  overflowTextColor?: string
  /**
   * 自定义根节点 class
   */
  customClass?: string
}

export type SeeAvatarGroupEmits = {
  /** 点击某个头像（index 为数据下标；溢出徽标为 -1） */
  onClick: [index: number, item: AvatarGroupItem | null]
}
