import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-tree-select', {
  title: '分类选择',
  category: '导航组件',
  description: '左侧导航 + 右侧选项的分类选择器，支持单选/多选、徽标与禁用，适合电商类目筛选。',
  examples: [
    ['基本使用', '<see-tree-select v-model="activeId" v-model:main-active-index="mainIndex" :items="items" />'],
    ['多选', '<see-tree-select v-model="activeIds" :items="items" :is-multiple="true" :max="3" />'],
    [
      '跨分类最多选两个城市，activeIds 绑定 ID 数组',
      "<see-tree-select v-model=\"activeIds\" v-model:main-active-index=\"mainIndex\" is-multiple :max=\"2\" :items=\"[\n  { title: '浙江', children: [{ id: 1, title: '杭州' }, { id: 2, title: '温州', isDisabled: true }, { id: '01', title: '宁波' }] },\n  { title: '江苏', children: [{ id: 5, title: '南京' }] }\n]\" />"
    ]
  ]
})
