import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeApprovalCard',
  tag: 'see-approval-card',
  title: '审批卡片',
  titleEn: 'ApprovalCard',
  category: '业务组件',
  description:
    '审批卡片：展示审批标题、审批单号（可复制）、申请人、申请时间、金额与申请事由，支持待审批/已通过/已驳回/已撤回状态；待审批时显示驳回与同意按钮，其他状态显示查看详情按钮，常用于 OA 审批、费用报销与 SaaS 工作流。',
  docUrl: '/components/approval-card/',
  related: ['SeeContractCard', 'SeeBillCard', 'SeeTaskCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-approval-card title="差旅费报销" approval-no="SP202612250001" applicant="张三" apply-time="2026-12-25 10:00" :amount="1280.5" reason="上海出差交通与住宿费用" status="pending" @onApprove="onApprove" @onReject="onReject" />'
    },
    {
      title: '已通过',
      code: '<see-approval-card title="采购申请" approval-no="SP202612250002" applicant="李四" :amount="5600" status="approved" @onDetail="onDetail" />'
    }
  ]
}

export default meta
