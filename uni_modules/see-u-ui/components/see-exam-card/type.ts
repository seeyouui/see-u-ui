/** SeeExamCard 状态 */
export type ExamCardStatus = 'upcoming' | 'ongoing' | 'grading' | 'passed' | 'failed' | 'missed'

export interface SeeExamCardProps {
  /**
   * 考试标题
   * @default ''
   */
  title?: string
  /**
   * 科目 / 分类（为空时不显示）
   * @default ''
   */
  subject?: string
  /**
   * 考试编号（为空时不显示）
   * @default ''
   */
  examCode?: string
  /**
   * 开始时间文案（与结束时间为空时不显示该行）
   * @default ''
   */
  startTime?: string
  /**
   * 结束时间文案（与开始时间为空时不显示该行）
   * @default ''
   */
  endTime?: string
  /**
   * 考试时长（非负有限数字或数字字符串向下取整并显示为“N 分钟”，非数字字符串原样显示，为空、负数或非有限数字不显示）
   * @default ''
   */
  duration?: number | string
  /**
   * 题目数量（非负有限数字或数字字符串向下取整并显示为“N 题”，非数字字符串原样显示，为空、负数或非有限数字不显示）
   * @default ''
   */
  questionCount?: number | string
  /**
   * 得分（非负有限数字或数字字符串原样显示数值，非数字字符串原样显示，为空、负数或非有限数字不显示）
   * @default ''
   */
  score?: number | string
  /**
   * 及格分（非负有限数字或数字字符串原样显示数值，非数字字符串原样显示，为空、负数或非有限数字不显示）
   * @default ''
   */
  passScore?: number | string
  /**
   * 状态（非法值回退为 upcoming）
   * @default 'upcoming'
   */
  status?: ExamCardStatus
  /**
   * 自定义进入考试按钮文案（空则使用内置文案）
   * @default ''
   */
  enterText?: string
  /**
   * 自定义提醒按钮文案（空则使用内置文案）
   * @default ''
   */
  remindText?: string
  /**
   * 自定义查看报告按钮文案（空则使用内置文案）
   * @default ''
   */
  reportText?: string
  /**
   * 自定义重新考试按钮文案（空则使用内置文案）
   * @default ''
   */
  retakeText?: string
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
   * 是否显示复制考试编号按钮
   * @default true
   */
  isCopyable?: boolean
  /**
   * 是否显示操作按钮（进行中为进入考试，未开始为查看详情与提醒，已通过为查看报告，未通过为查看报告与重新考试，缺考为查看详情与重新考试，阅卷中为查看详情）
   * @default true
   */
  isShowActions?: boolean
  /**
   * 是否禁用点击、复制与操作按钮
   * @default false
   */
  isDisabled?: boolean
  /**
   * 无障碍标签（为空时由“考试”、标题、考试编号与状态文案以空格拼接）
   * @default ''
   */
  ariaLabel?: string
}

export type SeeExamCardEmits = {
  onClick: []
  onEnter: [status: ExamCardStatus]
  onRemind: [status: ExamCardStatus]
  onReport: [status: ExamCardStatus]
  onRetake: [status: ExamCardStatus]
  onDetail: [status: ExamCardStatus]
  onCopy: [examCode: string]
}

export interface SeeExamCardExpose {
  /** 当前状态（非法值回退为 upcoming） */
  status: ExamCardStatus
  /** 进入考试（仅 ongoing 状态且未禁用时触发 onEnter） */
  enter: () => void
  /** 提醒（仅 upcoming 状态且未禁用时触发 onRemind） */
  remind: () => void
  /** 查看报告（仅 passed 或 failed 状态且未禁用时触发 onReport） */
  report: () => void
  /** 重新考试（仅 failed 或 missed 状态且未禁用时触发 onRetake） */
  retake: () => void
  /** 查看详情（仅 upcoming、missed 或 grading 状态且未禁用时触发 onDetail） */
  detail: () => void
  /** 复制考试编号 */
  copy: () => void
}
