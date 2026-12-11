/**
 * SeeSafeArea 安全区
 */

export type SafeAreaPosition = 'top' | 'bottom' | 'left' | 'right' | 'top-bottom' | 'all'

export interface SeeSafeAreaProps {
  /**
   * 需要适配的边缘
   * @default 'bottom'
   */
  position?: SafeAreaPosition
  /**
   * 是否启用（便于条件关闭）
   * @default true
   */
  isEnabled?: boolean
  /**
   * 自定义额外内边距（叠加在安全区之上，支持 CSS 长度）
   * @default ''
   */
  offset?: string
  /**
   * 根节点自定义类名
   */
  customClass?: string
  /**
   * 无障碍标签
   */
  ariaLabel?: string
}

export type SeeSafeAreaEmits = {
  /** 点击容器 */
  onClick: []
}
