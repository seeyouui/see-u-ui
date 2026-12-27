import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-anchor', {
  title: '锚点导航',
  category: '导航组件',
  description: '页面章节锚点导航：点击滚动定位、滚动高亮当前节，支持垂直/水平布局与受控 modelValue / scrollTop，适合长文与文档页。',
  examples: [
    ['基本使用', "<see-anchor :items=\"[{ href: '#intro', title: '简介' }, { href: '#api', title: 'API' }]\" />"],
    ['水平布局', '<see-anchor direction="horizontal" :is-show-ink="false" :items="items" />']
  ],
  related: ['SeeBreadcrumb', 'SeeSticky', 'SeeSidebar']
})
