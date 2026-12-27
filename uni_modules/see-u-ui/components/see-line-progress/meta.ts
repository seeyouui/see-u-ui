import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-line-progress', {
  title: '线形进度条',
  category: '数据组件',
  description: '线形进度条组件，用于任务/上传/步骤进度展示，支持 normal/success/warning/error 状态、条纹动画、内外文本与圆角',
  examples: [
    ['基本使用', '<see-line-progress :percentage="50" />'],
    [
      '状态与条纹动画',
      '<see-line-progress :percentage="80" status="success" :striped="true" :animated="true" :textInside="true" @on-complete="onComplete" />'
    ]
  ]
})
