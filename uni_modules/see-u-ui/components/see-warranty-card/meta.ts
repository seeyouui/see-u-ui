import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeWarrantyCard',
  tag: 'see-warranty-card',
  title: '保修卡',
  titleEn: 'WarrantyCard',
  category: '业务组件',
  description:
    '保修卡：展示商品图片、名称、保修单号（可复制）、保修起止日期、剩余天数、保修进度与保障范围，支持保障中/即将到期/已过期/售后中状态与操作按钮，常用于售后服务、电子保修卡与延保服务列表。',
  docUrl: '/components/warranty-card/',
  related: ['SeeOrderCard', 'SeeReceiptCard', 'SeeMemberCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-warranty-card name="See 智能手表 S2" warranty-no="WR202612250001" start-date="2026-01-01" end-date="2027-12-31" :remaining-days="371" :total-days="730" coverage="整机保修，非人为损坏免费维修" @onAction="onAction" @onCopy="onCopy" />'
    },
    {
      title: '即将到期',
      code: '<see-warranty-card name="See 蓝牙耳机" warranty-no="WR202612250002" end-date="2027-01-10" :remaining-days="16" :total-days="365" status="expiring" @onAction="onAction" />'
    }
  ]
}

export default meta
