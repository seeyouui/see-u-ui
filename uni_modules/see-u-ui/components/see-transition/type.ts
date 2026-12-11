/**
 * SeeTransition 过渡动画
 */

export type TransitionName =
  | 'fade'
  | 'fade-up'
  | 'fade-down'
  | 'fade-left'
  | 'fade-right'
  | 'slide-up'
  | 'slide-down'
  | 'slide-left'
  | 'slide-right'
  | 'zoom'
  | 'zoom-fade'

export interface SeeTransitionProps {
  /**
   * 是否展示（支持 v-model:show）
   * @default false
   */
  show?: boolean
  /**
   * 动画类型
   * @default 'fade'
   */
  name?: TransitionName
  /**
   * 动画时长（ms）；可传对象分别控制进入/离开
   * @default 300
   */
  duration?: number | { enter?: number; leave?: number }
  /**
   * 初次渲染且 show=true 时是否播放进入动画
   * @default false
   */
  isAppear?: boolean
  /**
   * 自定义根节点 class
   * @default ''
   */
  customClass?: string
  /**
   * 离开动画结束后是否销毁插槽内容（false 时仅隐藏）
   * @default true
   */
  isDestroyOnHide?: boolean
}

export type SeeTransitionEmits = {
  'onUpdate:show': [value: boolean]
  onBeforeEnter: []
  onAfterEnter: []
  onBeforeLeave: []
  onAfterLeave: []
}

export type SeeTransitionExpose = {
  /** 手动播放进入动画 */
  enter: () => void
  /** 手动播放离开动画 */
  leave: () => void
}
