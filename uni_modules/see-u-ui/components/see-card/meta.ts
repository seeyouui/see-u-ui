import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-card', {
  title: '卡片',
  category: '布局组件',
  description: '卡片容器组件，支持标题、副标题、头部/底部插槽，可配置阴影、圆角、边框，并提供点击事件。',
  examples: [
    ['基本使用', '<see-card title="卡片标题" sub-title="副标题">\n  <text>这是卡片的内容区域</text>\n</see-card>'],
    [
      '带底部与点击事件',
      '<see-card title="卡片标题" shadow="hover" @on-click="handleClick">\n  <text>卡片内容</text>\n  <template #footer>\n    <text>底部区域</text>\n  </template>\n</see-card>'
    ]
  ]
})
