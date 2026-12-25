import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeAttendanceCard',
  tag: 'see-attendance-card',
  title: '考勤卡片',
  titleEn: 'AttendanceCard',
  category: '业务组件',
  description:
    '考勤卡片：展示日期/班次标题、地点/Wi-Fi 标签、上班与下班打卡时间、工作时长与备注，支持待打卡/正常/迟到/早退/缺勤/请假状态；待打卡时未上班打卡显示上班打卡按钮、已上班打卡显示下班打卡按钮，迟到/早退/缺勤显示补卡与申诉按钮，正常与请假显示查看详情按钮，常用于企业 HR 考勤打卡、排班记录与异常考勤处理。',
  docUrl: '/components/attendance-card/',
  related: ['SeeLeaveCard', 'SeeMeetingCard', 'SeeApprovalCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-attendance-card title="12-25 周五 · 早班 09:00-18:00" location="总部大楼 · Wi-Fi Office-5G" status="pending" @onClockIn="onClockIn" />'
    },
    {
      title: '异常考勤',
      code: '<see-attendance-card title="12-24 周四 · 早班" location="总部大楼" clock-in-time="09:26" clock-out-time="18:05" duration="8 小时 39 分" note="地铁故障导致迟到" status="late" @onSupplement="onSupplement" @onAppeal="onAppeal" />'
    }
  ]
}

export default meta
