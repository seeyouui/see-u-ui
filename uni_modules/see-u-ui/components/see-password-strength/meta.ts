import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-password-strength', {
  title: '密码强度',
  category: '表单组件',
  description: '密码强度指示器：根据长度与字符种类评估弱/中/强/很强，展示分段进度与等级文案。',
  examples: [['配合密码输入', '<see-input v-model="pwd" type="password" />\n<see-password-strength :password="pwd" />']],
  related: ['SeePasswordInput', 'SeeInput', 'SeeForm', 'SeeSlideVerify']
})
