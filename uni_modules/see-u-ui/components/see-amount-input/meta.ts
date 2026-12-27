import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-amount-input', {
  title: '金额输入',
  category: '表单组件',
  description: '金额输入框：默认联动 SeeNumberKeyboard（decimal），支持货币符号、小数位、最大/最小值与清空。',
  examples: [
    ['基础金额输入', '<see-amount-input v-model="amount" is-clearable />'],
    ['限制最大值', '<see-amount-input v-model="amount" :max="9999.99" currency="$" />']
  ],
  related: ['SeeNumberKeyboard', 'SeePrice', 'SeeInput', 'SeeNumberBox']
})
