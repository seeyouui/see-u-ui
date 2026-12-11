import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeePasswordInput',
  tag: 'see-password-input',
  title: '密码输入框',
  titleEn: 'PasswordInput',
  category: '表单组件',
  description: '密码输入框。基于 SeeCode 的薄封装，默认遮罩与数字键盘，适用于支付密码与验证码场景。',
  docUrl: '/components/password-input/',
  examples: [
    {
      title: '基本使用',
      code: ['<see-password-input v-model="value" @on-complete="onComplete" />'].join('\n')
    },
    {
      title: '明文显示',
      code: ['<see-password-input v-model="value" :is-mask="false" />'].join('\n')
    }
  ]
}

export default meta
