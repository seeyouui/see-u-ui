import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeRentCard',
  tag: 'see-rent-card',
  title: '租赁卡片',
  titleEn: 'RentCard',
  category: '业务组件',
  description:
    '租赁卡片：展示房源/单元标题、合同编号（可复制）、房东/经纪人、月租金与货币、租期、下次应付日与地址，支持履约中/即将到期/已逾期/续租中/已结束状态；即将到期与已逾期显示查看详情与缴纳租金按钮，履约中与续租中显示查看详情与续租按钮，已结束显示查看详情按钮，常用于公寓、房屋租赁与租约列表。',
  docUrl: '/components/rent-card/',
  related: ['SeeContractCard', 'SeeBillCard', 'SeeHotelCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-rent-card title="阳光花园 3 栋 1202" contract-no="HT2026120001" landlord="王先生" :rent="6800" period="2026-01-01 至 2026-12-31" due-date="2027-01-01" address="科技园南路 88 号" status="active" @onRenew="onRenew" @onDetail="onDetail" />'
    },
    {
      title: '即将到期',
      code: '<see-rent-card title="阳光花园 3 栋 1202" contract-no="HT2026120001" landlord="李经纪" :rent="6800" period="2026-01-01 至 2026-12-31" due-date="2026-12-28" address="科技园南路 88 号" status="dueSoon" @onPay="onPay" @onDetail="onDetail" />'
    }
  ]
}

export default meta
