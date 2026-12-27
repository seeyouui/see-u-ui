import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-color-picker', {
  title: '颜色选择器',
  category: '表单组件',
  description: 'HSV 颜色选择：饱和度/明度面板 + 色相条，可选 Alpha 与预设色板，输出 hex，适合主题色、标注色与设计工具场景。',
  examples: [
    ['基本使用', '<see-color-picker v-model="color" />'],
    ['预设色板', "<see-color-picker v-model=\"color\" :swatches=\"['#ee0a24', '#07c160', '#3c9cff']\" />"]
  ]
})
