/**
 * SeePopconfirm 气泡确认框
 */

import type { PopoverPosition } from '../see-popover/type'

export type PopconfirmConfirmType = 'primary' | 'danger' | 'warning'
export type { PopoverPosition as PopconfirmPosition }

export interface SeePopconfirmProps {
  /**
   * 是否显示（v-model）
   * @default false
   */
  show?: boolean
  /**
   * 标题
   * @default ''
   */
  title?: string
  /**
   * 确认文案 / 正文
   * @default ''
   */
  content?: string
  /**
   * 弹出位置（同 Popover）
   * @default 'top'
   */
  position?: PopoverPosition
  /**
   * 确认按钮文字
   * @default ''
   */
  confirmText?: string
  /**
   * 取消按钮文字
   * @default ''
   */
  cancelText?: string
  /**
   * 是否显示取消按钮
   * @default true
   */
  isShowCancelBtn?: boolean
  /**
   * 确认按钮类型
   * @default 'primary'
   */
  confirmType?: PopconfirmConfirmType
  /**
   * 确认按钮是否加载中
   * @default false
   */
  isConfirmLoading?: boolean
  /**
   * 确认按钮是否禁用
   * @default false
   */
  isConfirmDisabled?: boolean
  /**
   * 是否显示警示图标
   * @default true
   */
  isShowIcon?: boolean
  /**
   * 是否禁用（点击触发器不弹出）
   * @default false
   */
  isDisabled?: boolean
  /**
   * 是否显示箭头
   * @default true
   */
  isShowArrow?: boolean
  /**
   * 偏移距离(rpx)
   * @default 12
   */
  offset?: number
  /**
   * z-index
   * @default 2000
   */
  zIndex?: number
  /**
   * 气泡宽度
   * @default 'auto'
   */
  width?: string
  /**
   * 最大宽度
   * @default '560rpx'
   */
  maxWidth?: string
  /**
   * 关闭前钩子，返回 false 阻止关闭
   * @default null
   */
  beforeClose?: ((action: 'confirm' | 'cancel') => boolean | Promise<boolean>) | null
}

export type SeePopconfirmEmits = {
  /** 点击确认 */
  onConfirm: []
  /** 点击取消 */
  onCancel: []
  /** 打开时触发 */
  onOpen: []
  /** 关闭时触发 */
  onClose: []
  /** v-model 更新 */
  'update:show': [value: boolean]
}
