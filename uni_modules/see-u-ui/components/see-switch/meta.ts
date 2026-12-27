import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-switch', {
  title: '开关选择器',
  category: '表单组件',
  description: '开关选择器，在开/关两种对立状态间切换，支持自定义选中值、颜色、文字描述与 small/default/large 尺寸',
  examples: [
    ['基本使用', '<see-switch v-model="value" />'],
    ['自定义文字与颜色', '<see-switch v-model="value" active-text="开" inactive-text="关" active-color="#07c160" @on-change="handleChange" />']
  ]
})
