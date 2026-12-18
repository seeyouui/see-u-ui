import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeAmountInput',
  tag: 'see-amount-input',
  title: '金额输入',
  titleEn: 'AmountInput',
  category: '表单组件',
  description: '金额输入框：默认联动 SeeNumberKeyboard（decimal），支持货币符号、小数位、最大/最小值与清空。',
  docUrl: '/components/amount-input/',
  related: ['SeeNumberKeyboard', 'SeePrice', 'SeeInput', 'SeeNumberBox'],
  examples: [
    {
      title: '基础金额输入',
      code: '<see-amount-input v-model="amount" is-clearable />'
    },
    {
      title: '限制最大值',
      code: '<see-amount-input v-model="amount" :max="9999.99" currency="$" />'
    }
  ]
}

export default meta
