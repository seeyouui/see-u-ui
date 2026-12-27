import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-sidebar', {
  title: '侧边导航',
  category: '导航组件',
  description: '垂直侧边导航，用于分类切换。支持徽标/红点、禁用项、选中指示条与自定义宽度/颜色。',
  examples: [
    ['基本使用', "<see-sidebar v-model=\"active\" :items=\"[\n  { title: '分类一' },\n  { title: '分类二' },\n  { title: '分类三' }\n]\" />"],
    [
      '徽标与禁用',
      "<see-sidebar v-model=\"active\" :items=\"[\n  { title: '热门', badge: 5 },\n  { title: '新品', dot: true },\n  { title: '下架', isDisabled: true }\n]\" />"
    ]
  ]
})
