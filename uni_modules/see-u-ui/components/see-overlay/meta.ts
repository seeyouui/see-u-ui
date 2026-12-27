import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-overlay', {
  title: '遮罩层',
  category: '布局组件',
  description: '全屏半透明遮罩层，常用于弹窗、抽屉的背景，支持点击关闭、渐显动画、自定义背景色、透明度与层级。',
  examples: [
    ['基本使用', '<see-overlay v-model:show="show" @on-click="show = false" />'],
    ['自定义透明度与内容', '<see-overlay v-model:show="show" :opacity="0.5" :duration="300">\n  <view>遮罩上的内容</view>\n</see-overlay>']
  ]
})
