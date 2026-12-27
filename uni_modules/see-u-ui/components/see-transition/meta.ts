import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-transition', {
  title: '过渡动画',
  category: '基础组件',
  description: '声明式进入/离开过渡，内置 fade / slide / zoom 等动画，基于 useTransition，适合包裹任意内容做显隐动效。',
  examples: [
    ['基本使用', '<see-transition :show="show" name="fade">\n  <view>内容</view>\n</see-transition>'],
    ['上滑进入', '<see-transition v-model:show="show" name="slide-up" :duration="280">\n  <view class="card">面板</view>\n</see-transition>']
  ]
})
