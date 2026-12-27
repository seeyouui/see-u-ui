import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-circle-progress', {
  title: '环形进度条',
  category: '数据组件',
  description: '环形进度展示：状态色、自定义直径/环宽、起始方位、填充色与中心文案插槽，CSS 半环跨端实现。',
  examples: [
    ['基本使用', '<see-circle-progress :percentage="65" />'],
    ['起始方位与填充', '<see-circle-progress :percentage="60" start-position="right" fill-color="#ecf5ff" text-color="#2979ff" />']
  ]
})
