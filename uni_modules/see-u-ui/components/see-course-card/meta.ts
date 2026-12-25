import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeCourseCard',
  tag: 'see-course-card',
  title: '课程卡片',
  titleEn: 'CourseCard',
  category: '业务组件',
  description:
    '课程卡片：展示课程标题、课程编号（可复制）、讲师、分类/标签、课程安排/下次上课时间、已完成/总课时与学习进度百分比条，支持未开始/学习中/已完成/已过期状态；未开始显示开始学习按钮，学习中显示继续学习按钮，已完成显示复习与查看证书按钮，已过期显示查看详情与续费按钮，常用于在线教育、企业培训与学习中心的我的课程列表。',
  docUrl: '/components/course-card/',
  related: ['SeeTrainCard', 'SeeCertificate', 'SeeCheckIn'],
  examples: [
    {
      title: '基础用法',
      code: '<see-course-card title="Vue 3 从入门到实战" course-code="CRS-2026-001" instructor="张老师" category="前端开发" schedule="下次上课 12-28 19:30" :completed-lessons="6" :total-lessons="24" status="learning" @onContinue="onContinue" />'
    },
    {
      title: '已完成课程',
      code: '<see-course-card title="TypeScript 进阶" course-code="CRS-2026-002" instructor="李老师" category="前端开发" :completed-lessons="18" :total-lessons="18" status="completed" @onReview="onReview" @onCertificate="onCertificate" />'
    }
  ]
}

export default meta
