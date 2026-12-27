import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-space', {
  title: '间距',
  category: '布局组件',
  description: '设置元素之间的间距。支持水平/垂直方向、预设或自定义间距、对齐、换行与子项拉伸，适合按钮组、标签组等场景。',
  examples: [
    [
      '基本使用',
      '<see-space>\n  <see-button title="按钮" />\n  <see-button title="按钮" type="primary" />\n  <see-button title="按钮" type="success" />\n</see-space>'
    ],
    ['垂直间距', '<see-space direction="vertical" size="large">\n  <see-button title="按钮 A" />\n  <see-button title="按钮 B" />\n</see-space>'],
    [
      '自动换行',
      '<see-space wrap size="small">\n  <see-tag type="primary">标签1</see-tag>\n  <see-tag type="primary">标签2</see-tag>\n  <see-tag type="primary">标签3</see-tag>\n</see-space>'
    ]
  ]
})
