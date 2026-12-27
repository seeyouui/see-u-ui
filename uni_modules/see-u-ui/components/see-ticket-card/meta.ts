import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-ticket-card', {
  title: '票券卡片',
  category: '业务组件',
  description:
    '票券卡片：展示标题、场次、时间、地点、座位与分组票券码，支持未使用/已使用/已过期/已退款状态、复制票券码、使用按钮及 primary/orange/dark 三种主题，常用于电影票、演出票与门票订单。',
  examples: [
    [
      '基础用法',
      '<see-ticket-card title="星际穿越 重映" subtitle="IMAX 3D" time="2026-12-31 19:30" venue="万达影城 3 号厅" seat="6 排 8 座" code="TK20261231001" @onAction="onAction" />'
    ],
    ['已使用状态', '<see-ticket-card title="城市音乐节" status="used" code="MF88001234" theme="orange" />']
  ],
  related: ['SeeCoupon', 'SeePickupCode', 'SeeOrderCard', 'SeeQrcode']
})
