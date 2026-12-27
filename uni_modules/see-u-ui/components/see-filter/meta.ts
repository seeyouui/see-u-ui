import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-filter', {
  title: '筛选',
  category: '业务组件',
  description: '底部弹出的多分组筛选面板：支持单选/多选、重置与确认，受控 modelValue，适合商品列表与搜索结果过滤。',
  examples: [
    ['基本使用', '<see-filter v-model:show="show" :groups="groups" v-model="values" @on-confirm="onConfirm" />'],
    ['多选分组', '<see-filter :show="true" :groups="multiGroups" />']
  ]
})
