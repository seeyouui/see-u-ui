import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-bank-card', {
  title: '银行卡',
  category: '业务组件',
  description: '银行卡展示卡片：银行名、卡类型、掩码/完整卡号与持卡人，适用于支付方式选择与账户列表。',
  examples: [
    ['掩码卡号', '<see-bank-card bank-name="SeeYou Bank" card-number="6222021234567890" card-type="debit" />'],
    ['选中态', '<see-bank-card bank-name="SeeYou Bank" card-number="6222021234567890" is-selected @onClick="onPick" />']
  ],
  related: ['SeeAmountInput', 'SeePrice', 'SeeContactCard', 'SeeCard']
})
