import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeWaterfall',
  tag: 'see-waterfall',
  title: '瀑布流',
  titleEn: 'Waterfall',
  category: '布局组件',
  description: '瀑布流布局：index 轮询与 shortest 最短列；onClick 回传全局下标；支持触底加载。',
  docUrl: '/components/waterfall/',
  examples: [
    { title: '基本使用', code: '<see-waterfall :list="list" :columns="2" />' },
    { title: '最短列分列', code: '<see-waterfall :list="list" distribute="shortest" />' }
  ]
}

export default meta
