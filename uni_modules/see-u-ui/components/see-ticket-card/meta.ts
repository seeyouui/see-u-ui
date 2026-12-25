import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeTicketCard',
  tag: 'see-ticket-card',
  title: '票券卡片',
  titleEn: 'TicketCard',
  category: '业务组件',
  description:
    '票券卡片：展示标题、场次、时间、地点、座位与分组票券码，支持未使用/已使用/已过期/已退款状态、复制票券码、使用按钮及 primary/orange/dark 三种主题，常用于电影票、演出票与门票订单。',
  docUrl: '/components/ticket-card/',
  related: ['SeeCoupon', 'SeePickupCode', 'SeeOrderCard', 'SeeQrcode'],
  examples: [
    {
      title: '基础用法',
      code: '<see-ticket-card title="星际穿越 重映" subtitle="IMAX 3D" time="2026-12-31 19:30" venue="万达影城 3 号厅" seat="6 排 8 座" code="TK20261231001" @onAction="onAction" />'
    },
    {
      title: '已使用状态',
      code: '<see-ticket-card title="城市音乐节" status="used" code="MF88001234" theme="orange" />'
    }
  ]
}

export default meta
