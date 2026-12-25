import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeOvertimeCard',
  tag: 'see-overtime-card',
  title: '加班卡片',
  titleEn: 'OvertimeCard',
  category: '业务组件',
  description:
    '加班卡片：展示加班标题、加班单号（可复制）、申请人、开始/结束时间与加班时长、补偿方式（加班费/调休）与加班事由，支持待审批/已通过/已驳回/已撤销状态；待审批时申请人视角显示撤销按钮，审批人视角显示驳回与同意按钮，其他状态显示查看详情按钮，常用于企业 OA 加班申请、人事审批与考勤统计列表。',
  docUrl: '/components/overtime-card/',
  related: ['SeeLeaveCard', 'SeeAttendanceCard', 'SeeShiftCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-overtime-card title="周末加班" overtime-no="JB202612250001" applicant="张三" start-time="2026-12-26 09:00" end-time="2026-12-26 18:00" :hours="8" compensation="compOff" reason="版本上线支持" status="pending" @onWithdraw="onWithdraw" />'
    },
    {
      title: '审批人视角',
      code: '<see-overtime-card title="工作日加班" overtime-no="JB202612250002" applicant="李四" start-time="2026-12-25 19:00" end-time="2026-12-25 22:00" hours="3 小时" compensation="pay" status="pending" is-approver @onApprove="onApprove" @onReject="onReject" />'
    }
  ]
}

export default meta
