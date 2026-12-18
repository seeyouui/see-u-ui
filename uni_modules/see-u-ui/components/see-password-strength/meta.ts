import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeePasswordStrength',
  tag: 'see-password-strength',
  title: '密码强度',
  titleEn: 'PasswordStrength',
  category: '表单组件',
  description: '密码强度指示器：根据长度与字符种类评估弱/中/强/很强，展示分段进度与等级文案。',
  docUrl: '/components/password-strength/',
  related: ['SeePasswordInput', 'SeeInput', 'SeeForm', 'SeeSlideVerify'],
  examples: [
    {
      title: '配合密码输入',
      code: '<see-input v-model="pwd" type="password" />\n<see-password-strength :password="pwd" />'
    }
  ]
}

export default meta
