import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeLeaveCard',
  tag: 'see-leave-card',
  title: '请假卡片',
  titleEn: 'LeaveCard',
  category: '业务组件',
  description:
    '请假卡片：展示请假类型/标题、请假单号（可复制）、申请人、开始/结束时间与请假时长、请假事由，支持待审批/已通过/已驳回/已撤销状态；待审批时申请人视角显示撤销按钮，审批人视角显示驳回与同意按钮，其他状态显示查看详情按钮，常用于企业 HR 请假申请、考勤审批与 OA 流程列表。',
  docUrl: '/components/leave-card/',
  related: ['SeeApprovalCard', 'SeeExpenseCard', 'SeeContractCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-leave-card title="年假" leave-no="QJ202612250001" applicant="张三" start-time="2026-12-28 09:00" end-time="2026-12-29 18:00" duration="2 天" reason="回老家探亲" status="pending" @onWithdraw="onWithdraw" />'
    },
    {
      title: '审批人视角',
      code: '<see-leave-card title="病假" leave-no="QJ202612250002" applicant="李四" start-time="2026-12-25 09:00" end-time="2026-12-25 13:00" duration="4 小时" status="pending" is-approver @onApprove="onApprove" @onReject="onReject" />'
    }
  ]
}

export default meta
