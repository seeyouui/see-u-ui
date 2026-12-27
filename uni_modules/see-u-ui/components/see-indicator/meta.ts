import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-indicator', {
  title: '指示器',
  category: '数据组件',
  description: '独立页码/轮播指示器：dots/line/number 三种形态，支持横向/纵向与点击切换，可搭配自定义轮播或分页内容使用。',
  examples: [
    ['基础圆点', '<see-indicator :count="5" v-model="current" />'],
    ['可点击短线', '<see-indicator :count="4" v-model="current" type="line" is-clickable />']
  ],
  related: ['SeeSwiper', 'SeePagination', 'SeeTabs', 'SeeSubsection']
})
