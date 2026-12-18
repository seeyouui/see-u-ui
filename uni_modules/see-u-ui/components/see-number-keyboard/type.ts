/** SeeNumberKeyboard 键盘模式 */
export type NumberKeyboardMode = 'number' | 'decimal' | 'idcard' | 'custom'

/**
 * SeeNumberKeyboard Props
 */
export interface SeeNumberKeyboardProps {
  /**
   * 是否展示键盘（v-model:show）
   * @default false
   */
  show?: boolean
  /**
   * 键盘模式：数字 / 小数 / 身份证 / 自定义
   * @default 'number'
   */
  mode?: NumberKeyboardMode
  /**
   * 自定义右下角额外按键文案（mode=custom 时生效）
   * @default ''
   */
  extraKey?: string
  /**
   * 自定义右下角额外按键取值（默认等于 extraKey）
   * @default ''
   */
  extraKeyValue?: string
  /**
   * 是否显示关闭按钮
   * @default true
   */
  isShowClose?: boolean
  /**
   * 是否显示删除键
   * @default true
   */
  isShowDelete?: boolean
  /**
   * 是否随机打乱数字键顺序
   * @default false
   */
  isRandom?: boolean
  /**
   * 标题文案
   * @default ''
   */
  title?: string
  /**
   * 删除键文案
   * @default ''
   */
  deleteText?: string
  /**
   * 关闭键文案
   * @default ''
   */
  closeText?: string
  /**
   * 点击遮罩是否关闭
   * @default true
   */
  isCloseOnClickOverlay?: boolean
  /**
   * 是否适配底部安全区
   * @default true
   */
  isSafeArea?: boolean
  /**
   * 最大输入长度（<=0 表示不限制）
   * @default 0
   */
  maxLength?: number
  /**
   * 受控输入值（可选，用于 maxLength 限制）
   * @default ''
   */
  modelValue?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

/**
 * SeeNumberKeyboard Events
 */
export type SeeNumberKeyboardEmits = {
  /** 展示状态更新 */
  'update:show': [show: boolean]
  /** 输入值更新（当使用 modelValue 时） */
  'update:modelValue': [value: string]
  /** 点击数字/额外按键 */
  onInput: [key: string]
  /** 点击删除键 */
  onDelete: []
  /** 点击关闭键或遮罩关闭 */
  onClose: []
  /** 打开完成 */
  onOpen: []
  /** 关闭完成 */
  onClosed: []
}

/**
 * SeeNumberKeyboard Expose
 */
export interface SeeNumberKeyboardExpose {
  /** 打开键盘 */
  open: () => void
  /** 关闭键盘 */
  close: () => void
}
