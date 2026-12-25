import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeGymCard',
  tag: 'see-gym-card',
  title: '健身卡',
  titleEn: 'GymCard',
  category: '业务组件',
  description:
    '健身卡：展示场馆名称、卡号/预约码（可复制）、课程/套餐名称、教练、时间/有效期、剩余次数/天数与位置，支持生效中/已预约/已签到/已完成/已过期/已冻结状态；已预约显示取消预约与签到按钮，生效中显示查看详情与预约按钮，已过期显示查看详情与续费按钮，已冻结显示查看详情与解冻按钮，已签到与已完成显示查看详情与评价按钮，常用于健身房、运动场馆预约与会员卡列表。',
  docUrl: '/components/gym-card/',
  related: ['SeeCourseCard', 'SeeExamCard', 'SeeClinicCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-gym-card venue="星动健身（科技园店）" plan="年卡会员" card-code="GYM2026120001" coach="李教练" period="2026-01-01 至 2026-12-31" :remaining="365" remaining-unit="days" location="3F 力量区" status="active" @onBook="onBook" @onDetail="onDetail" />'
    },
    {
      title: '已预约',
      code: '<see-gym-card venue="星动健身（科技园店）" plan="动感单车课" card-code="BK20261226008" coach="王教练" period="2026-12-26 19:00-20:00" :remaining="8" location="2F 单车房" status="booked" @onCancel="onCancel" @onCheckIn="onCheckIn" />'
    }
  ]
}

export default meta
