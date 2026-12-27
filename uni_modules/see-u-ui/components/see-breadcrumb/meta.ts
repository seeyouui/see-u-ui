import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-breadcrumb', {
  title: '面包屑',
  category: '导航组件',
  description: '页面路径面包屑：支持站内 to / 外链 href、自定义分隔符、中间折叠与禁用项，适合多级详情与后台层级导航。',
  examples: [
    ['基本使用', "<see-breadcrumb :items=\"[{ text: '首页', to: '/pages/index/index' }, { text: '分类' }, { text: '详情' }]\" />"],
    [
      '自定义分隔符',
      "<see-breadcrumb separator=\">\" :items=\"[{ text: 'Home', to: '/pages/index/index' }, { text: 'Docs' }, { text: 'Button' }]\" />"
    ],
    ['中间折叠', '<see-breadcrumb :max-count="4" :items="items" />']
  ],
  related: ['SeeNavbar', 'SeeSteps', 'SeeSidebar']
})
