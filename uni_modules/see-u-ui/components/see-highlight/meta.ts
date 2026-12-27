import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-highlight', {
  title: '文本高亮',
  category: '基础组件',
  description: '按关键词高亮文本片段，支持多关键词、大小写、自动转义与自定义高亮样式，适合搜索结果与关键词标注。',
  examples: [
    ['基本使用', '<see-highlight source-string="欢迎使用 SeeYouUI 组件库" keywords="SeeYouUI" />'],
    ['多关键词', '<see-highlight source-string="Vue3 + TypeScript + uni-app" :keywords="[\'Vue3\', \'uni-app\']" />'],
    [
      '多条搜索结果共用一份关键词。点击高亮片段可取得文本和从零开始的命中序号',
      '<see-highlight v-for="hit in hits" :key="hit.id" :source-string="hit.text" :keywords="keywords" @on-click-highlight="onMatch" />'
    ]
  ]
})
