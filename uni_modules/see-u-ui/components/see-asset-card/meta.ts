import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeAssetCard',
  tag: 'see-asset-card',
  title: '资产卡片',
  titleEn: 'AssetCard',
  category: '业务组件',
  description:
    '资产卡片：展示资产名称、资产编码（可复制）、分类、型号、保管人、部门、存放位置、购置日期与资产价值，支持使用中/闲置/维修中/已借出/已报废状态；闲置时显示借用与领用按钮，使用中/已借出显示报修与归还按钮，维修中/已报废显示查看详情按钮，常用于企业固定资产、IT 设备台账与设备借用管理。',
  docUrl: '/components/asset-card/',
  related: ['SeeWorkOrderCard', 'SeeContractCard', 'SeeBillCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-asset-card name="MacBook Pro 14" asset-code="ZC202612250001" category="电子设备" model="M4 Pro / 24GB" custodian="张三" department="研发部" location="总部大楼 3F-A12" purchase-date="2026-03-18" :value="16999" status="inUse" @onReturn="onReturn" @onRepair="onRepair" />'
    },
    {
      title: '闲置（借用 / 领用）',
      code: '<see-asset-card name="便携投影仪" asset-code="ZC202612250002" category="会议设备" model="XGIMI H6" location="仓库 B-02" :value="3999" status="idle" @onBorrow="onBorrow" @onClaim="onClaim" />'
    }
  ]
}

export default meta
