import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-auto-complete', {
  title: '自动补全',
  category: '表单组件',
  description: '自动补全输入框：支持静态过滤与异步防抖联想、匹配片段高亮、H5 键盘导航、自定义选项插槽与全端兼容。',
  examples: [
    ['静态候选筛选', '<see-auto-complete v-model="keyword" :options="options" is-clearable />'],
    ['异步防抖联想', '<see-auto-complete v-model="keyword" :fetch-suggestions="fetchRemote" :debounce="200" />'],
    ['大列表按原顺序显示前 10 个匹配项', '<see-auto-complete v-model="keyword" :options="options" :max-suggestions="10" />']
  ],
  related: ['SeeInput', 'SeeSearch', 'SeeSelect', 'SeeInputTag']
})
