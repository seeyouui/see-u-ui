import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeTripCard',
  tag: 'see-trip-card',
  title: '出差卡片',
  titleEn: 'TripCard',
  category: '业务组件',
  description:
    '出差卡片：展示出差标题、出差单号（可复制）、申请人、出发/目的城市、开始/结束日期与出差天数、交通方式、预算与出差事由，支持待审批/已通过/已驳回/出差中/已完成/已撤销状态；待审批时申请人视角显示撤销按钮，审批人视角显示驳回与同意按钮，其他状态显示查看详情按钮，常用于企业 OA 出差申请、差旅审批与行程列表。',
  docUrl: '/components/trip-card/',
  related: ['SeeLeaveCard', 'SeeExpenseCard', 'SeeApprovalCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-trip-card title="上海客户拜访" trip-no="CC202612250001" applicant="张三" departure="北京" destination="上海" start-date="2026-12-28" end-date="2026-12-30" duration="3 天" transport="高铁" budget="¥3,500.00" reason="拜访重点客户" status="pending" @onWithdraw="onWithdraw" />'
    },
    {
      title: '审批人视角',
      code: '<see-trip-card title="深圳技术交流" trip-no="CC202612250002" applicant="李四" departure="广州" destination="深圳" start-date="2026-12-26" end-date="2026-12-26" duration="1 天" status="pending" is-approver @onApprove="onApprove" @onReject="onReject" />'
    }
  ]
}

export default meta
