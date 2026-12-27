import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-sticky', {
  title: '吸顶',
  category: '布局组件',
  description:
    '吸顶组件：页面或 scroll-view 滚动时固定内容；支持 offsetTop、container 边界限制，以及 scrollTop / check() 与小程序 scroll-view 联动。',
  examples: [
    ['基本使用', '<see-sticky :offset-top="0">\n  <view>吸顶内容</view>\n</see-sticky>'],
    [
      'scroll-view 联动',
      '<scroll-view scroll-y @scroll="onScroll">\n  <see-sticky :scroll-top="scrollTop" container="#box">...</see-sticky>\n</scroll-view>'
    ]
  ]
})
