import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-loading-icon', {
  title: '加载动画',
  category: '布局组件',
  description: '加载动画图标，支持 spinner / circular / dots / pulse 四种类型，可自定义尺寸、颜色和动画速度。',
  examples: [
    ['基本使用', '<see-loading-icon type="spinner" size="60rpx" color="#3c9cff" />'],
    ['三点弹跳', '<see-loading-icon type="dots" :speed="1" />']
  ]
})
