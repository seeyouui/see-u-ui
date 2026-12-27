import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-waterfall', {
  title: '瀑布流',
  category: '布局组件',
  description: '瀑布流布局：index 轮询与 shortest 最短列；onClick 回传全局下标；支持触底加载。',
  examples: [
    ['基本使用', '<see-waterfall :list="list" :columns="2" />'],
    ['最短列分列', '<see-waterfall :list="list" distribute="shortest" />']
  ]
})
