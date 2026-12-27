import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-slider', {
  title: '滑动选择器',
  category: '表单组件',
  description: '滑动选择器，拖动滑块选择数值，支持范围选择、垂直模式、步长刻度、值展示与自定义颜色',
  examples: [
    ['基本使用', '<see-slider v-model="value" :min="0" :max="100" />'],
    ['范围选择', '<see-slider v-model="range" is-range is-show-value @on-change="handleChange" />']
  ]
})
