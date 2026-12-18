/** 密码强度等级 0=空 1=弱 2=中 3=强 4=很强 */
export type PasswordStrengthLevel = 0 | 1 | 2 | 3 | 4

/**
 * SeePasswordStrength Props
 */
export interface SeePasswordStrengthProps {
  /**
   * 待评估的密码字符串
   * @default ''
   */
  password?: string
  /**
   * 自定义等级文案（从弱到很强，长度 4；空等级不展示）
   * @default []
   */
  labels?: string[]
  /**
   * 是否显示等级文字
   * @default true
   */
  isShowLabel?: boolean
  /**
   * 是否显示进度条
   * @default true
   */
  isShowBar?: boolean
  /**
   * 进度条高度（px）
   * @default 4
   */
  barHeight?: number
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

/**
 * SeePasswordStrength Events
 */
export type SeePasswordStrengthEmits = {
  /** 强度变化：level 与 0-100 分数 */
  onChange: [level: PasswordStrengthLevel, score: number]
}

/**
 * SeePasswordStrength Expose
 */
export interface SeePasswordStrengthExpose {
  /** 当前等级 */
  level: PasswordStrengthLevel
  /** 当前分数 0-100 */
  score: number
}
