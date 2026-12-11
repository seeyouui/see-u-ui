import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeTransition',
  tag: 'see-transition',
  title: '过渡动画',
  titleEn: 'Transition',
  category: '基础组件',
  description: '声明式进入/离开过渡，内置 fade / slide / zoom 等动画，基于 useTransition，适合包裹任意内容做显隐动效。',
  docUrl: '/components/transition/',
  examples: [
    {
      title: '基本使用',
      code: '<see-transition :show="show" name="fade">\n  <view>内容</view>\n</see-transition>'
    },
    {
      title: '上滑进入',
      code: '<see-transition v-model:show="show" name="slide-up" :duration="280">\n  <view class="card">面板</view>\n</see-transition>'
    }
  ]
}

export default meta
