import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-image', {
  title: '图片',
  category: '基础组件',
  description: '基于 uni-app image 二次封装的图片组件，集成加载动画、错误占位、点击预览、遮罩层与淡入效果',
  examples: [
    ['基本使用', '<see-image src="https://www.seeuui.cn/logo.png" width="80px" height="80px" :radius="8" />'],
    [
      '开启预览与错误占位',
      '<see-image\n  src="https://www.seeuui.cn/logo.png"\n  width="120px"\n  height="120px"\n  :previewMode="true"\n  :showErrorImage="true"\n  errorImage="/static/error.png"\n  @on-click="onClick"\n/>'
    ]
  ]
})
