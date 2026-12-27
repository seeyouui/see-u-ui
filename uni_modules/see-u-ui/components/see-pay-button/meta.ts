import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-pay-button', {
  title: '支付栏',
  category: '业务组件',
  description: '底部支付栏：展示应付金额与支付按钮，支持加载/禁用、固定底栏与安全区，适用于结算与收银台。',
  examples: [
    ['基础支付栏', '<see-pay-button :amount="128.5" @onSubmit="onPay" />'],
    ['自定义文案', '<see-pay-button :amount="99" button-text="确认付款" tip-text="含运费" />']
  ],
  related: ['SeeAmountInput', 'SeeBankCard', 'SeeSubmitBar', 'SeePrice', 'SeeGoodsAction']
})
