import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-loading-page', {
  title: '加载页',
  category: '布局组件',
  description: '页面/区域加载状态遮罩，内置加载动画与提示文字，可选全屏，支持自定义图标类型、大小、背景和层级。',
  examples: [
    ['基本使用', '<see-loading-page :loading="isLoading" message="加载中...">\n  <view>内容区域</view>\n</see-loading-page>'],
    ['全屏加载', '<see-loading-page :loading="isLoading" is-fullscreen icon-type="circular" icon-size="100rpx" />'],
    ['仅展示内置图标', '<see-loading-page :loading="true" :is-show-message="false" icon-type="dots" />']
  ]
})
