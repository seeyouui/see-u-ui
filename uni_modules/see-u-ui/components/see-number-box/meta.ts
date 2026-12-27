import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-number-box', {
  title: '步进器',
  category: '表单组件',
  description: '数字步进器，通过加减按钮或输入调整数值，支持最小/最大值、步长、小数位数、异步模式与尺寸',
  examples: [
    ['基本使用', '<see-number-box v-model="value" />'],
    ['范围与步长', '<see-number-box v-model="value" :min="1" :max="10" :step="2" @on-change="handleChange" />']
  ]
})
