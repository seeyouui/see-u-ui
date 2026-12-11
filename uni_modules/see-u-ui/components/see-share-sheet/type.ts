/**
 * SeeShareSheet 分享面板
 */
export interface ShareSheetNativePayload {
  /** 分享标题 */
  title?: string
  /** 分享链接（H5 / 部分渠道） */
  url?: string
  /** 分享摘要 */
  summary?: string
  /** 分享图片 */
  imageUrl?: string
  /** App uni.share 的 provider，如 weixin */
  provider?: string
  /** App uni.share 的场景 type */
  type?: number
  /** App 小程序路径等扩展字段 */
  href?: string
}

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
  /**
   * 点击后尝试系统原生分享（H5 Web Share API / App uni.share）
   * @default false
   */
  isNativeShare?: boolean
  /** 覆盖组件级原生分享内容 */
  share?: ShareSheetNativePayload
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
  /**
   * 默认原生分享内容（选项未单独指定 share 时使用）
   */
  share?: ShareSheetNativePayload
}

export type SeeShareSheetEmits = {
  onSelect: [option: ShareSheetOption, index: number]
  /** 原生分享成功 */
  onShareSuccess: [option: ShareSheetOption, index: number]
  /** 原生分享失败或不可用（仍会触发 onSelect） */
  onShareFail: [option: ShareSheetOption, index: number, error?: unknown]
  onCancel: []
  onOpen: []
  onClose: []
  'update:show': [value: boolean]
}
