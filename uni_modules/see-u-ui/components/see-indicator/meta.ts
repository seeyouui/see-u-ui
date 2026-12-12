import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeIndicator',
  tag: 'see-indicator',
  title: '指示器',
  titleEn: 'Indicator',
  category: '数据组件',
  description: '独立页码/轮播指示器：dots/line/number 三种形态，支持横向/纵向与点击切换，可搭配自定义轮播或分页内容使用。',
  docUrl: '/components/indicator/',
  related: ['SeeSwiper', 'SeePagination', 'SeeTabs', 'SeeSubsection'],
  examples: [
    {
      title: '基础圆点',
      code: '<see-indicator :count="5" v-model="current" />'
    },
    {
      title: '可点击短线',
      code: '<see-indicator :count="4" v-model="current" type="line" is-clickable />'
    }
  ]
}

export default meta
