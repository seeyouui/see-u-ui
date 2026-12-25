import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeParcelCard',
  tag: 'see-parcel-card',
  title: '包裹卡片',
  titleEn: 'ParcelCard',
  category: '业务组件',
  description:
    '包裹卡片：展示快递公司、运单号（可复制）、取件码、快递柜/驿站位置、收件人、到达时间与逾期时间，支持运输中/待取件/已取件/已逾期/已退回状态；运输中显示查看物流按钮，待取件/已逾期显示出示取件码与取件按钮，已取件/已退回显示查看详情按钮，常用于快递柜取件、驿站代收与包裹物流列表。',
  docUrl: '/components/parcel-card/',
  related: ['SeeVehicleCard', 'SeeAssetCard', 'SeeTicketCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-parcel-card courier="顺丰速运" tracking-no="SF1234567890123" pickup-code="8-2-1605" location="1 号楼大厅 A 柜 12 格" recipient="张三" arrival-time="2026-12-25 10:20" overdue-time="2026-12-27 10:20" status="arrived" @onShowCode="onShowCode" @onPickup="onPickup" />'
    },
    {
      title: '运输中（查看物流）',
      code: '<see-parcel-card courier="中通快递" tracking-no="ZT9876543210987" recipient="李四" status="inTransit" @onTrack="onTrack" />'
    }
  ]
}

export default meta
