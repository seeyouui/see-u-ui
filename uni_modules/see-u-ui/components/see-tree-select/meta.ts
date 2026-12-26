import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeTreeSelect',
  tag: 'see-tree-select',
  title: '分类选择',
  titleEn: 'TreeSelect',
  category: '导航组件',
  description: '左侧导航 + 右侧选项的分类选择器，支持单选/多选、徽标与禁用，适合电商类目筛选。',
  docUrl: '/components/tree-select/',
  examples: [
    {
      title: '基本使用',
      code: '<see-tree-select v-model="activeId" v-model:main-active-index="mainIndex" :items="items" />'
    },
    {
      title: '多选',
      code: '<see-tree-select v-model="activeIds" :items="items" :is-multiple="true" :max="3" />'
    },
    {
      title: '跨分类最多选两个城市，activeIds 绑定 ID 数组',
      code: [
        '<see-tree-select v-model="activeIds" v-model:main-active-index="mainIndex" is-multiple :max="2" :items="[',
        "  { title: '浙江', children: [{ id: 1, title: '杭州' }, { id: 2, title: '温州', isDisabled: true }, { id: '01', title: '宁波' }] },",
        "  { title: '江苏', children: [{ id: 5, title: '南京' }] }",
        ']" />'
      ].join('\n')
    }
  ]
}

export default meta
