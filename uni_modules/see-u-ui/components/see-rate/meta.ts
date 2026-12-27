import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-rate', {
  title: '评分',
  category: '表单组件',
  description: '星级评分，支持自定义星星数量、半星、颜色、图标、间距，可只读展示或点击清除',
  examples: [
    ['基本使用', '<see-rate v-model="value" />'],
    ['半星与自定义数量', '<see-rate v-model="value" :count="5" allow-half @on-change="handleChange" />']
  ]
})
