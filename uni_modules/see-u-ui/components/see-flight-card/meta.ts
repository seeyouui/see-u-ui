import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeFlightCard',
  tag: 'see-flight-card',
  title: '航班卡片',
  titleEn: 'FlightCard',
  category: '业务组件',
  description:
    '航班卡片：展示航司、航班号、出发/到达机场与时间、飞行时长、经停、跨天标记、舱位、登机口与座位，支持计划/登机中/已起飞/已到达/延误/已取消状态与操作按钮，常用于机票订单、行程列表与航班动态。',
  docUrl: '/components/flight-card/',
  related: ['SeeTicketCard', 'SeeBookingCard', 'SeeOrderCard', 'SeeSteps'],
  examples: [
    {
      title: '基础用法',
      code: '<see-flight-card airline="东方航空" flight-no="MU5101" date-text="2026-12-25 周五" from-code="SHA" from-city="上海虹桥" to-code="PEK" to-city="北京首都" depart-time="08:30" arrive-time="10:45" duration-text="2h15m" cabin="经济舱" @onAction="onAction" />'
    },
    {
      title: '登机中',
      code: '<see-flight-card flight-no="CA1831" from-code="PEK" to-code="CAN" depart-time="21:10" arrive-time="00:25" :day-offset="1" gate="C12" seat="32A" status="boarding" />'
    }
  ]
}

export default meta
