import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-grid', {
  title: '宫格布局',
  category: '布局组件',
  description: '宫格布局容器，搭配 see-grid-item 使用，可配置列数、间距、边框、正方形及点击反馈，子项支持图标、文字与跳转。',
  examples: [
    [
      '基本使用',
      '<see-grid :columns="4" :border="true">\n  <see-grid-item text="宫格1" icon="📱" />\n  <see-grid-item text="宫格2" icon="⭐" />\n  <see-grid-item text="宫格3" icon="📌" />\n  <see-grid-item text="宫格4" icon="🎨" />\n</see-grid>'
    ],
    [
      '正方形可点击',
      '<see-grid :columns="3" :gap="20" is-square is-clickable>\n  <see-grid-item text="设置" icon="⚙" to="/pages/setting/index" @on-click="handleClick" />\n</see-grid>'
    ]
  ]
})
