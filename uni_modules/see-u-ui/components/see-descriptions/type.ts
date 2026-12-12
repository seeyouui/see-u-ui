/**
 * SeeDescriptions 描述列表
 */

export type DescriptionsSize = 'small' | 'default' | 'large'
export type DescriptionsLayout = 'horizontal' | 'vertical'

export interface DescriptionsItem {
  /**
   * 标签
   */
  label: string
  /**
   * 内容（也可通过 #item 插槽自定义）
   */
  value?: string | number
  /**
   * 占据列数
   * @default 1
   */
  span?: number
  /**
   * 是否隐藏该项
   * @default false
   */
  isHidden?: boolean
  /**
   * 自定义 key（默认用 index）
   */
  key?: string | number
}

export interface SeeDescriptionsProps {
  /**
   * 标题
   * @default ''
   */
  title?: string
  /**
   * 描述项
   * @default []
   */
  items?: DescriptionsItem[]
  /**
   * 一行的描述项数量
   * @default 1
   */
  column?: number
  /**
   * 是否展示边框
   * @default false
   */
  bordered?: boolean
  /**
   * 尺寸
   * @default 'default'
   */
  size?: DescriptionsSize
  /**
   * 排版方向：horizontal 标签与内容同行；vertical 标签在上
   * @default 'horizontal'
   */
  layout?: DescriptionsLayout
  /**
   * 标签宽度（horizontal 时生效）
   * @default '160rpx'
   */
  labelWidth?: string
  /**
   * 是否在标签后显示冒号
   * @default true
   */
  colon?: boolean
  /**
   * 标签文字颜色
   * @default 'var(--see-tips-color, #909399)'
   */
  labelColor?: string
  /**
   * 内容文字颜色
   * @default 'var(--see-text-color, #303133)'
   */
  contentColor?: string
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeDescriptionsEmits = {
  /** 点击某一项 */
  onClickItem: [payload: { item: DescriptionsItem; index: number }]
}
