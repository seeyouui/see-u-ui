import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeExamCard',
  tag: 'see-exam-card',
  title: '考试卡片',
  titleEn: 'ExamCard',
  category: '业务组件',
  description:
    '考试卡片：展示考试标题、考试编号（可复制）、科目/分类、开始/结束时间与时长、题目数量、得分与及格分，支持未开始/进行中/阅卷中/已通过/未通过/缺考状态；进行中显示进入考试按钮，未开始显示查看详情与提醒按钮，已通过显示查看报告按钮，未通过显示查看报告与重新考试按钮，缺考显示查看详情与重新考试按钮，阅卷中显示查看详情按钮，常用于在线考试、职业资格认证与课程测评列表。',
  docUrl: '/components/exam-card/',
  related: ['SeeCourseCard', 'SeePrescriptionCard', 'SeeClinicCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-exam-card title="前端开发工程师认证" subject="前端开发" exam-code="EX20261226001" start-time="2026-12-26 09:00" end-time="2026-12-26 11:00" :duration="120" :question-count="100" :pass-score="60" status="upcoming" @onRemind="onRemind" @onDetail="onDetail" />'
    },
    {
      title: '进行中',
      code: '<see-exam-card title="Java 程序设计期末考试" subject="计算机" exam-code="EX20261225003" start-time="2026-12-25 14:00" end-time="2026-12-25 16:00" :duration="120" :question-count="50" status="ongoing" @onEnter="onEnter" />'
    }
  ]
}

export default meta
