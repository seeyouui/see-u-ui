import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-number-keyboard', {
  title: '数字键盘',
  category: '表单组件',
  description: '底部弹出数字键盘：支持 number/decimal/idcard/custom 模式、随机排序、安全区适配与遮罩关闭。',
  examples: [
    ['基础数字键盘', '<see-number-keyboard v-model:show="show" @onInput="onInput" @onDelete="onDelete" />'],
    ['小数与随机顺序', '<see-number-keyboard v-model:show="show" mode="decimal" is-random />']
  ],
  related: ['SeeKeyboard', 'SeePasswordInput', 'SeeCode', 'SeeInput']
})
