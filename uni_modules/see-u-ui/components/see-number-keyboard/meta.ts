import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeNumberKeyboard',
  tag: 'see-number-keyboard',
  title: '数字键盘',
  titleEn: 'NumberKeyboard',
  category: '表单组件',
  description: '底部弹出数字键盘：支持 number/decimal/idcard/custom 模式、随机排序、安全区适配与遮罩关闭。',
  docUrl: '/components/number-keyboard/',
  related: ['SeeKeyboard', 'SeePasswordInput', 'SeeCode', 'SeeInput'],
  examples: [
    {
      title: '基础数字键盘',
      code: '<see-number-keyboard v-model:show="show" @onInput="onInput" @onDelete="onDelete" />'
    },
    {
      title: '小数与随机顺序',
      code: '<see-number-keyboard v-model:show="show" mode="decimal" is-random />'
    }
  ]
}

export default meta
