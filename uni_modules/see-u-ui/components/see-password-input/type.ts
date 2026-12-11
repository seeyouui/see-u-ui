/**
 * SeePasswordInput 密码输入框
 * @description 基于 SeeCode 的密码输入薄封装，默认遮罩与数字键盘
 */
import type { CodeType, CodeSize } from '../see-code/type'

export interface SeePasswordInputProps {
  /**
   * 绑定值（v-model）
   * @default ''
   */
  modelValue?: string
  /**
   * 密码长度
   * @default 6
   */
  length?: number
  /**
   * 是否自动聚焦
   * @default false
   */
  isFocus?: boolean
  /**
   * 是否禁用
   * @default false
   */
  isDisabled?: boolean
  /**
   * 是否只读
   * @default false
   */
  isReadonly?: boolean
  /**
   * 尺寸
   * @default 'default'
   */
  size?: CodeSize
  /**
   * 显示类型
   * @default 'box'
   */
  type?: CodeType
  /**
   * 是否遮罩（圆点）
   * @default true
   */
  isMask?: boolean
  /**
   * 格子间距，单位 rpx
   * @default 16
   */
  gap?: number
  /**
   * 是否显示光标
   * @default true
   */
  isCursor?: boolean
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeePasswordInputEmits = {
  onChange: [value: string]
  onComplete: [value: string]
  onFocus: []
  onBlur: []
  'update:modelValue': [value: string]
}
