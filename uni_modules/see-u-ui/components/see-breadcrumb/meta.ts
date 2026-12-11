import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeBreadcrumb',
  tag: 'see-breadcrumb',
  title: '面包屑',
  titleEn: 'Breadcrumb',
  category: '导航组件',
  description: '页面路径面包屑：支持站内 to / 外链 href、自定义分隔符、中间折叠与禁用项，适合多级详情与后台层级导航。',
  docUrl: '/components/breadcrumb/',
  related: ['SeeNavbar', 'SeeSteps', 'SeeSidebar'],
  examples: [
    {
      title: '基本使用',
      code: "<see-breadcrumb :items=\"[{ text: '首页', to: '/pages/index/index' }, { text: '分类' }, { text: '详情' }]\" />"
    },
    {
      title: '自定义分隔符',
      code: "<see-breadcrumb separator=\">\" :items=\"[{ text: 'Home', to: '/pages/index/index' }, { text: 'Docs' }, { text: 'Button' }]\" />"
    },
    {
      title: '中间折叠',
      code: '<see-breadcrumb :max-count="4" :items="items" />'
    }
  ]
}

export default meta
