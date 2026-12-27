import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-collapse', {
  title: '折叠面板',
  category: '反馈组件',
  description: '折叠面板容器，配合 see-collapse-item 子项使用，v-model 绑定展开项 name 数组，支持手风琴模式（isAccordion）与子项图标、禁用、懒加载',
  examples: [
    [
      '基本使用',
      '<see-collapse v-model="activeNames" @on-change="onChange">\n  <see-collapse-item name="1" title="标题一">内容一</see-collapse-item>\n  <see-collapse-item name="2" title="标题二">内容二</see-collapse-item>\n</see-collapse>'
    ],
    [
      '手风琴模式',
      '<see-collapse v-model="activeNames" :is-accordion="true">\n  <see-collapse-item name="1" title="标题一" icon="star">内容一</see-collapse-item>\n  <see-collapse-item name="2" title="标题二" :is-disabled="true">内容二</see-collapse-item>\n</see-collapse>'
    ]
  ]
})
