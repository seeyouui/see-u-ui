import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeHotelCard',
  tag: 'see-hotel-card',
  title: '酒店卡片',
  titleEn: 'HotelCard',
  category: '业务组件',
  description:
    '酒店卡片：展示酒店图片、名称、评分、房型、地址、入住/离店日期、晚数、房间数、入住人数与总价，支持待支付/已确认/已入住/已完成/已取消状态与操作按钮，常用于酒店订单、行程列表与预订记录。',
  docUrl: '/components/hotel-card/',
  related: ['SeeFlightCard', 'SeeBookingCard', 'SeeOrderCard', 'SeeStoreCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-hotel-card name="See 酒店 静安店" :rating="4.8" room-type="豪华大床房 · 含双早" address="上海市静安区南京西路 100 号" check-in="12-25 周五" check-out="12-27 周日" :nights="2" :rooms="1" :guests="2" :price="1360" @onAction="onAction" />'
    },
    {
      title: '待支付',
      code: '<see-hotel-card name="See 民宿" check-in="12-30 周三" check-out="12-31 周四" :price="399" status="pending" @onAction="onAction" />'
    }
  ]
}

export default meta
