import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-divider', {
  title: '分割线',
  category: '布局组件',
  description: '水平/垂直分割线，支持虚线、hairline、中间文案与左右对齐；纯线条场景可继续使用 SeeLine',
  examples: [
    ['基本使用', '<see-divider content="文本" />'],
    ['虚线 + 左对齐文案', '<see-divider content="左侧" content-position="left" is-dashed />'],
    ['垂直分割', '<see-divider is-vertical />']
  ]
})
