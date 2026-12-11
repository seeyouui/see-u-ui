import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeSidebar',
  tag: 'see-sidebar',
  title: '侧边导航',
  titleEn: 'Sidebar',
  category: '导航组件',
  description: '垂直侧边导航，用于分类切换。支持徽标/红点、禁用项、选中指示条与自定义宽度/颜色。',
  docUrl: '/components/sidebar/',
  examples: [
    {
      title: '基本使用',
      code: ['<see-sidebar v-model="active" :items="[', "  { title: '分类一' },", "  { title: '分类二' },", "  { title: '分类三' }", ']" />'].join(
        '\n'
      )
    },
    {
      title: '徽标与禁用',
      code: [
        '<see-sidebar v-model="active" :items="[',
        "  { title: '热门', badge: 5 },",
        "  { title: '新品', dot: true },",
        "  { title: '下架', isDisabled: true }",
        ']" />'
      ].join('\n')
    }
  ]
}

export default meta
