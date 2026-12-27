import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-input', {
  title: '输入框',
  category: '表单组件',
  description: '文本输入框，支持 text/number/password 等类型、清除按钮、字数统计、前后缀图标、密码切换及格式化，可接入表单校验',
  examples: [
    ['基本使用', '<see-input v-model="value" placeholder="请输入内容" />'],
    ['密码框带清除', '<see-input v-model="pwd" type="password" is-show-password is-clearable placeholder="请输入密码" />']
  ]
})
