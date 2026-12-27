import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-line', {
  title: '线条',
  category: '布局组件',
  description: '水平或垂直分割线，支持实线/虚线、自定义颜色、粗细、长度和外边距。',
  examples: [
    ['基本使用', '<see-line color="#e5e5e5" margin="20rpx 0" />'],
    ['虚线与垂直线', '<see-line is-dashed color="#999" />\n<see-line direction="vertical" length="40rpx" size="2px" />']
  ]
})
