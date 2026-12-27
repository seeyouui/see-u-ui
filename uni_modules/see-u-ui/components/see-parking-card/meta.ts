import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-parking-card', {
  title: '停车卡片',
  category: '业务组件',
  description:
    '停车卡片：展示车牌号、停车场名称、入场时间、停车时长与费用，支持停车中/待缴费/已缴费/已离场状态与操作按钮，常用于停车缴费、停车记录与离场凭证。',
  examples: [
    [
      '基础用法',
      '<see-parking-card plate="粤B·12345" lot-name="万象城停车场" entry-time="2026-12-25 10:30" :duration="95" :fee="12" status="unpaid" @onAction="onAction" />'
    ],
    ['已缴费', '<see-parking-card plate="粤B·12345" lot-name="万象城停车场" :duration="95" :fee="12" status="paid" />']
  ],
  related: ['SeeOrderCard', 'SeePayButton', 'SeePrice', 'SeeLicensePlate']
})
