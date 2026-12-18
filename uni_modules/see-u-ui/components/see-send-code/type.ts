/** SeeSendCode 尺寸 */
export type SendCodeSize = 'small' | 'default' | 'large'

/** SeeSendCode 外观 */
export type SendCodeVariant = 'text' | 'button'

/**
 * SeeSendCode Props
 */
export interface SeeSendCodeProps {
  /**
   * 倒计时秒数
   * @default 60
   */
  seconds?: number
  /**
   * 默认按钮文案
   * @default ''
   */
  text?: string
  /**
   * 倒计时中文案模板，使用 `{s}` 作为剩余秒数占位
   * @default ''
   */
  countingText?: string
  /**
   * 外观：文字链接 / 按钮
   * @default 'text'
   */
  variant?: SendCodeVariant
  /**
   * 尺寸
   * @default 'default'
   */
  size?: SendCodeSize
  /**
   * 是否禁用（外部禁用，不含倒计时禁用）
   * @default false
   */
  isDisabled?: boolean
  /**
   * 是否自动开始倒计时（点击后立刻开始；设为 false 时可在 onSend 成功后手动 start）
   * @default true
   */
  isAutoStart?: boolean
  /**
   * 发送前校验，返回 false 或 rejected Promise 时不开始倒计时
   */
  beforeSend?: () => boolean | Promise<boolean>
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

/**
 * SeeSendCode Events
 */
export type SeeSendCodeEmits = {
  /** 点击发送（通过 beforeSend 后触发） */
  onSend: []
  /** 倒计时开始 */
  onStart: [seconds: number]
  /** 倒计时结束 */
  onFinish: []
  /** 倒计时每秒回调 */
  onChange: [seconds: number]
}

/**
 * SeeSendCode Expose
 */
export interface SeeSendCodeExpose {
  /** 开始倒计时 */
  start: (seconds?: number) => void
  /** 重置为可发送状态 */
  reset: () => void
}
