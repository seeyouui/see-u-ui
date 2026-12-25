import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeWorkOrderCard',
  tag: 'see-work-order-card',
  title: '工单卡片',
  titleEn: 'WorkOrderCard',
  category: '业务组件',
  description:
    '工单卡片：展示工单标题、工单编号（可复制）、优先级（低/中/高/紧急）、分类、报修人、处理人、创建时间、截止时间与问题描述，支持待受理/处理中/已解决/已关闭/已取消状态；待受理时显示接单与开始处理按钮，处理中显示解决与完成按钮，已解决/已关闭/已取消显示查看详情与重新打开按钮，常用于客服工单、IT 服务台、物业报修与 OA 工单列表。',
  docUrl: '/components/work-order-card/',
  related: ['SeeVisitorCard', 'SeeApprovalCard', 'SeeContractCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-work-order-card title="打印机无法连接网络" order-no="WO202612250001" priority="high" category="IT 设备" reporter="张三" assignee="李四" created-time="2026-12-25 09:00" due-time="2026-12-26 18:00" description="三楼打印机无法连接公司网络" status="open" @onAccept="onAccept" @onStart="onStart" />'
    },
    {
      title: '处理中（解决 / 完成）',
      code: '<see-work-order-card title="会议室投影仪故障" order-no="WO202612250002" priority="urgent" category="会议设备" reporter="王五" assignee="赵六" status="processing" @onResolve="onResolve" @onComplete="onComplete" />'
    }
  ]
}

export default meta
