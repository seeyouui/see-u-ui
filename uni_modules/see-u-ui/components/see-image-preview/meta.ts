import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-image-preview', {
  title: '图片预览',
  category: '反馈组件',
  description: '全屏图片预览：左右滑动、双击/捏合缩放、页码指示、关闭按钮与点击关闭，H5 / 小程序 / App 通用。',
  examples: [
    ['基本使用', '<see-image-preview v-model:show="show" :images="images" :start-position="0" @on-change="onChange" />'],
    ['禁用缩放', '<see-image-preview v-model:show="show" :images="images" :is-zoomable="false" />']
  ]
})
