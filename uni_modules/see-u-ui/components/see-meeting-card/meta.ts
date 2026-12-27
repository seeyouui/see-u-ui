import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-meeting-card', {
  title: '会议卡片',
  category: '业务组件',
  description:
    '会议卡片：展示会议标题、会议号（可复制）、组织者、开始/结束时间与会议时长、会议室/地点（或线上会议标记）、参会人数，支持未开始/进行中/已结束/已取消状态；未开始时显示取消与加入/签到按钮，进行中显示加入/签到按钮，已结束与已取消显示查看详情按钮，常用于企业 OA 会议列表、会议室预订与线上会议入口。',
  examples: [
    [
      '基础用法',
      '<see-meeting-card title="产品周会" meeting-no="812 3456 7890" organizer="张三" start-time="12-28 10:00" end-time="12-28 11:00" duration="1 小时" location="3F 会议室 A" :attendee-count="8" status="upcoming" @onJoin="onJoin" @onCancel="onCancel" />'
    ],
    [
      '线上会议',
      '<see-meeting-card title="季度复盘" meeting-no="556 1234 0001" organizer="李四" start-time="12-25 14:00" end-time="12-25 15:30" duration="1.5 小时" is-online :attendee-count="24" status="ongoing" @onJoin="onJoin" />'
    ]
  ],
  related: ['SeeLeaveCard', 'SeeApprovalCard', 'SeeBookingCard']
})
