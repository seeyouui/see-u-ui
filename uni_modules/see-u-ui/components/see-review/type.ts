export interface SeeReviewProps {
  /**
   * 用户昵称
   * @default ''
   */
  nickname?: string
  /**
   * 用户头像地址
   * @default ''
   */
  avatar?: string
  /**
   * 是否匿名评价（显示匿名昵称与默认头像）
   * @default false
   */
  isAnonymous?: boolean
  /**
   * 评分（0-5，支持小数，四舍五入到整星展示）
   * @default 5
   */
  rate?: number
  /**
   * 是否显示评分星级
   * @default true
   */
  isRate?: boolean
  /**
   * 评价时间
   * @default ''
   */
  time?: string
  /**
   * 已购规格描述
   * @default ''
   */
  spec?: string
  /**
   * 评价内容
   * @default ''
   */
  content?: string
  /**
   * 评价图片列表
   * @default []
   */
  images?: string[]
  /**
   * 商家回复
   * @default ''
   */
  reply?: string
  /**
   * 是否显示点赞
   * @default true
   */
  isLikeable?: boolean
  /**
   * 是否已点赞
   * @default false
   */
  isLiked?: boolean
  /**
   * 点赞数
   * @default 0
   */
  likeCount?: number
  /**
   * 无障碍标签
   * @default ''
   */
  ariaLabel?: string
}

export type SeeReviewEmits = {
  onClick: []
  onImageClick: [index: number, src: string]
  onLike: [liked: boolean]
}

export interface SeeReviewExpose {
  /** 展示用的昵称（匿名时为匿名文案） */
  displayName: string
  /** 展示用的整星数量（0-5） */
  stars: number
}
