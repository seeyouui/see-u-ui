import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeColorPicker',
  tag: 'see-color-picker',
  title: '颜色选择器',
  titleEn: 'ColorPicker',
  category: '表单组件',
  description: 'HSV 颜色选择：饱和度/明度面板 + 色相条，可选 Alpha 与预设色板，输出 hex，适合主题色、标注色与设计工具场景。',
  docUrl: '/components/color-picker/',
  examples: [
    {
      title: '基本使用',
      code: '<see-color-picker v-model="color" />'
    },
    {
      title: '预设色板',
      code: `<see-color-picker v-model="color" :swatches="['#ee0a24', '#07c160', '#3c9cff']" />`
    }
  ]
}

export default meta
