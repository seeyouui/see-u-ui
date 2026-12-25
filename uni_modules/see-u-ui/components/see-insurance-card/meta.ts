import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeInsuranceCard',
  tag: 'see-insurance-card',
  title: '保单卡片',
  titleEn: 'InsuranceCard',
  category: '业务组件',
  description:
    '保单卡片：展示保单名称、保单号（可复制）、被保险人、保障期限、保额、保费与剩余保障天数，支持待生效/保障中/已过期/已退保状态与操作按钮，常用于保险订单、保单列表与理赔入口。',
  docUrl: '/components/insurance-card/',
  related: ['SeeContractCard', 'SeeBillCard', 'SeeWarrantyCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-insurance-card policy-name="综合意外险" policy-no="P202612250001" insured="张三" start-date="2026-01-01" end-date="2026-12-31" :coverage="500000" :premium="128" :days-left="30" status="active" @onAction="onAction" @onCopy="onCopy" />'
    },
    {
      title: '待生效',
      code: '<see-insurance-card policy-name="百万医疗险" policy-no="P202612250002" insured="李四" start-date="2027-01-01" end-date="2027-12-31" :coverage="1000000" :premium="368" status="pending" @onAction="onAction" />'
    }
  ]
}

export default meta
