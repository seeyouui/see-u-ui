import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-fixed-nav', {
  title: '悬浮导航',
  category: '导航组件',
  description: '贴边悬浮导航：展开收起导航项列表，支持左右贴边、遮罩、自定义按钮/列表插槽，适合商品详情快捷入口与运营悬浮菜单。',
  examples: [
    ['基本使用', '<see-fixed-nav v-model:show="show" :list="list" @on-select="onSelect" />'],
    ['左侧贴边', '<see-fixed-nav v-model:show="show" position="left" :list="list" />'],
    ['无遮罩', '<see-fixed-nav v-model:show="show" :list="list" :is-overlay="false" />']
  ]
})
