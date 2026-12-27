import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-select', {
  title: '经典下拉框',
  category: '表单组件',
  description: '下拉选择器,支持单选/多选、搜索过滤、远程搜索、分组、清除及标签数限制,options 用 label/value 结构',
  examples: [
    ['基本使用', '<see-select v-model="value" :options="options" placeholder="请选择" @on-change="handleChange" />'],
    ['多选可搜索', '<see-select v-model="list" :options="options" is-multiple is-filterable is-clearable />'],
    [
      '折叠多选标签。显示前两项，+N 表示其余已选项，绑定值保留全部选项',
      '<see-select v-model="ids" :options="options" is-multiple :max-tag-count="2" />'
    ]
  ]
})
