import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeBankCard',
  tag: 'see-bank-card',
  title: '银行卡',
  titleEn: 'BankCard',
  category: '业务组件',
  description: '银行卡展示卡片：银行名、卡类型、掩码/完整卡号与持卡人，适用于支付方式选择与账户列表。',
  docUrl: '/components/bank-card/',
  related: ['SeeAmountInput', 'SeePrice', 'SeeContactCard', 'SeeCard'],
  examples: [
    {
      title: '掩码卡号',
      code: '<see-bank-card bank-name="SeeYou Bank" card-number="6222021234567890" card-type="debit" />'
    },
    {
      title: '选中态',
      code: '<see-bank-card bank-name="SeeYou Bank" card-number="6222021234567890" is-selected @onClick="onPick" />'
    }
  ]
}

export default meta
