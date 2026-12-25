import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeVisitorCard',
  tag: 'see-visitor-card',
  title: '访客卡片',
  titleEn: 'VisitorCard',
  category: '业务组件',
  description:
    '访客卡片：展示访客姓名、单位、电话、访客单号/通行码（可复制）、被访人、来访时间、地点/门岗与来访事由，支持待审批/已通过/已签到/已完成/已驳回/已过期状态；待审批时访客视角显示取消预约按钮，审批人视角显示驳回与同意按钮，已通过时显示出示通行证与签到按钮，其他状态显示查看详情按钮，常用于企业/园区访客预约、访客审批与门岗通行记录。',
  docUrl: '/components/visitor-card/',
  related: ['SeeTripCard', 'SeeBookingCard', 'SeeApprovalCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-visitor-card visitor-name="张三" company="示例科技有限公司" phone="138****0001" visit-no="FK202612250001" host="李四" visit-time="2026-12-26 10:00" location="总部大楼 · 东门" purpose="商务洽谈" status="pending" @onCancel="onCancel" />'
    },
    {
      title: '已通过（出示通行证 / 签到）',
      code: '<see-visitor-card visitor-name="王五" company="园区合作伙伴" visit-no="FK202612250002" host="赵六" visit-time="2026-12-25 14:00" location="研发中心 · 南门" status="approved" @onShowPass="onShowPass" @onCheckIn="onCheckIn" />'
    }
  ]
}

export default meta
