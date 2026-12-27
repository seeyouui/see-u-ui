import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-train-card', {
  title: '火车票卡片',
  category: '业务组件',
  description:
    '火车票卡片：展示车次号、车次类型、出发日期、出发/到达时间与车站、历时、跨天标记、检票口、车厢、座位、席别、乘车人与票价，支持待支付/已出票/已发车/已到达/已退票状态与操作按钮，常用于火车票订单、行程列表与出行提醒。',
  examples: [
    [
      '基础用法',
      '<see-train-card train-no="G1234" train-type="高铁" date-text="12-25 周五" depart-time="08:00" arrive-time="12:28" from-station="上海虹桥" to-station="北京南" duration-text="4时28分" gate="A12" carriage="05" seat="12A" seat-class="二等座" passenger="张三" :price="553" @onAction="onAction" />'
    ],
    [
      '待支付',
      '<see-train-card train-no="D2286" depart-time="18:10" arrive-time="20:05" from-station="杭州东" to-station="南京南" :price="117.5" status="pending" @onAction="onAction" />'
    ]
  ],
  related: ['SeeFlightCard', 'SeeHotelCard', 'SeeTicketCard', 'SeeOrderCard']
})
