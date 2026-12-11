import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeHighlight',
  tag: 'see-highlight',
  title: '文本高亮',
  titleEn: 'Highlight',
  category: '基础组件',
  description: '按关键词高亮文本片段，支持多关键词、大小写、自动转义与自定义高亮样式，适合搜索结果与关键词标注。',
  docUrl: '/components/highlight/',
  examples: [
    {
      title: '基本使用',
      code: '<see-highlight source-string="欢迎使用 SeeYouUI 组件库" keywords="SeeYouUI" />'
    },
    {
      title: '多关键词',
      code: '<see-highlight source-string="Vue3 + TypeScript + uni-app" :keywords="[\'Vue3\', \'uni-app\']" />'
    }
  ]
}

export default meta
