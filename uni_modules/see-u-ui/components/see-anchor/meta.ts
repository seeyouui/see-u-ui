import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeAnchor',
  tag: 'see-anchor',
  title: '锚点导航',
  titleEn: 'Anchor',
  category: '导航组件',
  description: '页面章节锚点导航：点击滚动定位、滚动高亮当前节，支持垂直/水平布局与受控 modelValue / scrollTop，适合长文与文档页。',
  docUrl: '/components/anchor/',
  related: ['SeeBreadcrumb', 'SeeSticky', 'SeeSidebar'],
  examples: [
    {
      title: '基本使用',
      code: "<see-anchor :items=\"[{ href: '#intro', title: '简介' }, { href: '#api', title: 'API' }]\" />"
    },
    {
      title: '水平布局',
      code: '<see-anchor direction="horizontal" :is-show-ink="false" :items="items" />'
    }
  ]
}

export default meta
