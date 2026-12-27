import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-search', {
  title: '搜索',
  category: '表单组件',
  description: '搜索框，支持占位提示、清除按钮、右侧操作按钮、round/square 形状及尺寸，键盘确认触发搜索',
  examples: [
    ['基本使用', '<see-search v-model="value" placeholder="请输入搜索内容" @on-search="handleSearch" />'],
    ['带操作按钮', '<see-search v-model="value" is-show-action action-text="搜索" @on-cancel="handleCancel" />']
  ]
})
