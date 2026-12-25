import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeShiftCard',
  tag: 'see-shift-card',
  title: '排班卡片',
  titleEn: 'ShiftCard',
  category: '业务组件',
  description:
    '排班卡片：展示班次名称、班次编号（可复制）、日期与星期、开始/结束时间与时长、地点/岗位、值班人与交接备注，支持待上班/值班中/已完成/已换班/休息状态；待上班显示申请调整与换班按钮，值班中显示交接与签到按钮，已完成/已换班/休息显示查看详情按钮，常用于企业排班、门店与酒店班表、医院护士排班与值班交接。',
  docUrl: '/components/shift-card/',
  related: ['SeeAttendanceCard', 'SeeLeaveCard', 'SeeMeetingCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-shift-card title="早班" shift-code="SH20261228001" date="2026-12-28" weekday="周一" start-time="08:00" end-time="16:00" duration="8 小时" location="1F 前台" assignee="张三" status="upcoming" @onSwap="onSwap" @onRequestChange="onRequestChange" />'
    },
    {
      title: '值班中（交接 / 签到）',
      code: '<see-shift-card title="夜班" shift-code="SH20261225003" date="2026-12-25" weekday="周五" start-time="22:00" end-time="06:00" duration="8 小时" location="急诊科 护士站" assignee="李四" note="交接：3 床患者需每小时巡视" status="onDuty" @onCheckIn="onCheckIn" @onHandoff="onHandoff" />'
    }
  ]
}

export default meta
