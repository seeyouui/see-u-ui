import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-password-input', {
  title: '密码输入框',
  category: '表单组件',
  description: '密码输入框。基于 SeeCode 的薄封装，默认遮罩与数字键盘，适用于支付密码与验证码场景。',
  examples: [
    ['基本使用', '<see-password-input v-model="value" @on-complete="onComplete" />'],
    ['明文显示', '<see-password-input v-model="value" :is-mask="false" />']
  ]
})
