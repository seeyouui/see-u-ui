import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeePrescriptionCard',
  tag: 'see-prescription-card',
  title: '处方卡片',
  titleEn: 'PrescriptionCard',
  category: '业务组件',
  description:
    '处方卡片：展示处方标题/诊断、处方编号（可复制）、患者姓名、医生与科室、开具/有效期日期、用药摘要与药品数量、费用金额，支持待审核/已审核/已配药/已过期/已驳回状态；已审核显示购药/配药按钮，已配药与已过期显示查看详情与再次开方按钮，待审核与已驳回显示查看详情按钮，常用于互联网医院、电子处方与在线购药列表。',
  docUrl: '/components/prescription-card/',
  related: ['SeeClinicCard', 'SeeInsuranceCard', 'SeeBillCard'],
  examples: [
    {
      title: '基础用法',
      code: '<see-prescription-card title="上呼吸道感染" department="呼吸内科" prescription-no="RX20261225001" patient-name="张三" doctor-name="李医生" issue-date="2026-12-25" expiry-date="2026-12-28" medication-summary="阿莫西林胶囊 等" :item-count="3" :amount="86.5" status="approved" @onDispense="onDispense" />'
    },
    {
      title: '已配药',
      code: '<see-prescription-card title="高血压复诊" department="心血管内科" prescription-no="RX20261220008" patient-name="张三" doctor-name="王医生" medication-summary="硝苯地平缓释片" :item-count="1" :amount="32" status="dispensed" @onReorder="onReorder" @onDetail="onDetail" />'
    }
  ]
}

export default meta
