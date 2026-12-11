import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeSortButton',
  tag: 'see-sort-button',
  title: '排序按钮',
  titleEn: 'SortButton',
  category: '导航组件',
  description: '列表/工具栏排序按钮：在升序、降序与未排序间循环切换，适合筛选条与表头旁的独立排序入口。',
  docUrl: '/components/sort-button/',
  examples: [
    {
      title: '基本使用',
      code: '<see-sort-button v-model="order" title="价格" @on-change="onChange" />'
    },
    {
      title: '不允许重置为未排序',
      code: '<see-sort-button v-model="order" title="销量" :is-allow-reset="false" />'
    }
  ]
}

export default meta
