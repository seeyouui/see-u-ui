import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-textarea', {
  title: '文本域',
  category: '表单组件',
  description: '多行文本域，支持字数统计、自动增高、指定行数、清除按钮及键盘确认类型，可接入表单校验',
  examples: [
    ['基本使用', '<see-textarea v-model="value" placeholder="请输入内容" />'],
    ['限制字数并自动增高', '<see-textarea v-model="value" :maxlength="200" is-show-word-limit is-auto-height />']
  ]
})
