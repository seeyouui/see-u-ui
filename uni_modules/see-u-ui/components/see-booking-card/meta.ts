import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeBookingCard',
  tag: 'see-booking-card',
  title: '预约卡片',
  titleEn: 'BookingCard',
  category: '业务组件',
  description:
    '预约卡片：展示预约项目、副标题、日期、时段、地点、联系人、人数、预约编号与状态，支持待确认/已确认/已完成/已取消状态，以及取消预约与查看详情按钮，常用于服务预约、场地预订与到店预约记录。',
  docUrl: '/components/booking-card/',
  related: ['SeeOrderCard', 'SeeStoreCard', 'SeeTimeSelect', 'SeeCalendar'],
  examples: [
    {
      title: '基础用法',
      code: '<see-booking-card title="精致洗剪吹" subtitle="静安旗舰店" date-text="2026-12-26" time-text="14:00-15:00" location="上海市静安区南京西路 100 号" :people="2" status="confirmed" @onCancel="onCancel" @onDetail="onDetail" />'
    },
    {
      title: '已完成',
      code: '<see-booking-card title="肩颈按摩 60 分钟" date-text="2026-12-20" time-text="10:00-11:00" status="completed" />'
    }
  ]
}

export default meta
