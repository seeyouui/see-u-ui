import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeContractCard',
  tag: 'see-contract-card',
  title: '合同卡片',
  titleEn: 'ContractCard',
  category: '业务组件',
  description:
    '合同卡片：展示合同名称、合同编号（可复制）、签约方、合同起止日期、合同金额与签署进度，支持草稿/待签署/生效中/已到期/已终止状态与操作按钮，常用于电子合同、签约管理与 SaaS 合同列表。',
  docUrl: '/components/contract-card/',
  related: ['SeeOrderCard', 'SeeReceiptCard', 'SeeWarrantyCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-contract-card name="软件服务合同" contract-no="HT202612250001" party="上海示例科技有限公司" start-date="2026-01-01" end-date="2026-12-31" :amount="12800" status="active" @onAction="onAction" @onCopy="onCopy" />'
    },
    {
      title: '待签署',
      code: '<see-contract-card name="房屋租赁合同" contract-no="HT202612250002" party="张三" :amount="36000" :sign-progress="50" status="pending" @onAction="onAction" />'
    }
  ]
}

export default meta
