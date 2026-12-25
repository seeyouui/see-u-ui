import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeClinicCard',
  tag: 'see-clinic-card',
  title: '就诊卡片',
  titleEn: 'ClinicCard',
  category: '业务组件',
  description:
    '就诊卡片：展示医院与科室、医生姓名与职称、就诊号/排队号（可复制）、就诊人、就诊时间与诊室/楼层、挂号费，支持已预约/候诊中/就诊中/已完成/已取消/已过号状态；已预约显示取消预约与签到按钮，候诊中显示查看排队按钮，就诊中显示查看详情按钮，已完成显示重新预约与查看报告按钮，已取消与已过号显示查看详情与重新预约按钮，常用于互联网医院、门诊挂号与就诊记录列表。',
  docUrl: '/components/clinic-card/',
  related: ['SeeBookingCard', 'SeeQueueCard', 'SeeCheckIn'],
  examples: [
    {
      title: '基础用法',
      code: '<see-clinic-card hospital="市第一人民医院" department="心血管内科" doctor-name="王医生" doctor-title="主任医师" queue-no="A012" patient-name="张三" appointment-time="2026-12-26 09:30" room="门诊楼 3F 305" :fee="25" status="booked" @onCheckIn="onCheckIn" @onCancel="onCancel" />'
    },
    {
      title: '候诊中',
      code: '<see-clinic-card hospital="市第一人民医院" department="呼吸内科" doctor-name="李医生" doctor-title="副主任医师" queue-no="B007" patient-name="张三" room="门诊楼 2F 210" status="waiting" @onViewQueue="onViewQueue" />'
    }
  ]
}

export default meta
