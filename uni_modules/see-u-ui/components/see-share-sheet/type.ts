/**
 * SeeShareSheet 分享面板
 */
export interface ShareSheetOption {
  /** 名称 */
  name: string
  /** 图标（emoji / 字符） */
  icon?: string
  /** 描述 */
  description?: string
  /** 唯一值 */
  value?: string | number
  /** 是否禁用 */
  isDisabled?: boolean
}

export interface SeeShareSheetProps {
  /**
   * 是否显示（v-model:show）
   * @default false
   */
  show?: boolean
  /**
   * 标题
   * @default ''
   */
  title?: string
  /**
   * 描述
   * @default ''
   */
  description?: string
  /**
   * 选项；支持一维或二维（多行）
   * @default []
   */
  options?: ShareSheetOption[] | ShareSheetOption[][]
  /**
   * 取消按钮文字
   * @default '取消'
   */
  cancelText?: string
  /**
   * 是否显示取消按钮
   * @default true
   */
  isShowCancelBtn?: boolean
  /**
   * 每行显示个数（仅一维 options 时生效）
   * @default 4
   */
  columnNum?: number
  /**
   * z-index
   * @default 1001
   */
  zIndex?: number
  /**
   * 动画时长
   * @default 300
   */
  duration?: number
  /**
   * 点击遮罩是否关闭
   * @default true
   */
  isCloseOnClickOverlay?: boolean
  /**
   * 是否圆角
   * @default true
   */
  isRound?: boolean
  /**
   * 是否适配安全区
   * @default true
   */
  isSafeArea?: boolean
}

export type SeeShareSheetEmits = {
  onSelect: [option: ShareSheetOption, index: number]
  onCancel: []
  onOpen: []
  onClose: []
  'update:show': [value: boolean]
}
