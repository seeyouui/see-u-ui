/** SeeCourseCard 状态 */
export type CourseCardStatus = 'notStarted' | 'learning' | 'completed' | 'expired'

export interface SeeCourseCardProps {
  /**
   * 课程标题
   * @default ''
   */
  title?: string
  /**
   * 课程编号（为空时不显示）
   * @default ''
   */
  courseCode?: string
  /**
   * 讲师（为空时不显示）
   * @default ''
   */
  instructor?: string
  /**
   * 分类 / 标签（为空时不显示）
   * @default ''
   */
  category?: string
  /**
   * 课程安排 / 下次上课时间文案（为空时不显示）
   * @default ''
   */
  schedule?: string
  /**
   * 已完成课时数（非负有限数字；非法或为空时按 0 显示）
   * @default 0
   */
  completedLessons?: number | string
  /**
   * 总课时数（正有限数字；非法、为空或不大于 0 时不显示课时与进度）
   * @default ''
   */
  totalLessons?: number | string
  /**
   * 状态（非法值回退为 notStarted）
   * @default 'notStarted'
   */
  status?: CourseCardStatus
  /**
   * 自定义开始学习按钮文案（空则使用内置文案）
   * @default ''
   */
  startText?: string
  /**
   * 自定义继续学习按钮文案（空则使用内置文案）
   * @default ''
   */
  continueText?: string
  /**
   * 自定义复习按钮文案（空则使用内置文案）
   * @default ''
   */
  reviewText?: string
  /**
   * 自定义查看证书按钮文案（空则使用内置文案）
   * @default ''
   */
  certificateText?: string
  /**
   * 自定义续费按钮文案（空则使用内置文案）
   * @default ''
   */
  renewText?: string
  /**
   * 自定义查看详情按钮文案（空则使用内置文案）
   * @default ''
   */
  detailText?: string
  /**
   * 自定义复制按钮文案（空则使用内置文案）
   * @default ''
   */
  copyText?: string
  /**
   * 是否显示复制课程编号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示学习进度（已完成/总课时与进度百分比条）
   * @default true
   */
  isShowProgress?: boolean
  /**
   * 是否显示操作按钮（未开始为开始学习，学习中为继续学习，已完成为复习与查看证书，已过期为查看详情与续费）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“课程”、课程标题、课程编号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeCourseCardEmits = {
  onClick: []
  onStart: [status: CourseCardStatus]
  onContinue: [status: CourseCardStatus]
  onReview: [status: CourseCardStatus]
  onCertificate: [status: CourseCardStatus]
  onRenew: [status: CourseCardStatus]
  onDetail: [status: CourseCardStatus]
  onCopy: [courseCode: string]
}

export interface SeeCourseCardExpose {
  /** 当前状态（非法值回退为 notStarted） */
  status: CourseCardStatus
  /** 学习进度百分比（0-100 的整数；无有效总课时时为 0） */
  progress: number
  /** 开始学习（仅 notStarted 状态且未禁用时触发 onStart） */
  start: () => void
  /** 继续学习（仅 learning 状态且未禁用时触发 onContinue） */
  continue: () => void
  /** 复习（仅 completed 状态且未禁用时触发 onReview） */
  review: () => void
  /** 查看证书（仅 completed 状态且未禁用时触发 onCertificate） */
  certificate: () => void
  /** 续费（仅 expired 状态且未禁用时触发 onRenew） */
  renew: () => void
  /** 复制课程编号 */
  copy: () => void
}
