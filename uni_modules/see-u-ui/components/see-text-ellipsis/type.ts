/**
 * SeeTextEllipsis 文本省略
 */
export type TextEllipsisPosition = 'start' | 'middle' | 'end'

export interface SeeTextEllipsisProps {
  /**
   * 文本内容（也可用默认插槽）
   * @default ''
   */
  content?: string
  /**
   * 展示行数
   * @default 1
   */
  rows?: number
  /**
   * 展开操作文案
   * @default '展开'
   */
  expandText?: string
  /**
   * 收起操作文案
   * @default '收起'
   */
  collapseText?: string
  /**
   * 省略号
   * @default '...'
   */
  dots?: string
  /**
   * 省略位置（多行时仅 end 生效）
   * @default 'end'
   */
  position?: TextEllipsisPosition
  /**
   * 是否允许展开/收起
   * @default true
   */
  isExpandable?: boolean
  /**
   * 自定义根节点 class
   */
  customClass?: string
}

export type SeeTextEllipsisEmits = {
  /** 点击操作按钮 */
  onClickAction: [expanded: boolean]
  /** 展开 */
  onExpand: []
  /** 收起 */
  onCollapse: []
}

export type SeeTextEllipsisExpose = {
  /** 切换展开/收起 */
  toggle: (expanded?: boolean) => void
}
