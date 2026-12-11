import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

/** SeeSpace AI 元数据 */
const meta: ComponentMeta = {
  name: 'SeeSpace',
  tag: 'see-space',
  title: '间距',
  titleEn: 'Space',
  category: '布局组件',
  description: '设置元素之间的间距。支持水平/垂直方向、预设或自定义间距、对齐、换行与子项拉伸，适合按钮组、标签组等场景。',
  docUrl: '/components/space/',
  examples: [
    {
      title: '基本使用',
      code: [
        '<see-space>',
        '  <see-button title="按钮" />',
        '  <see-button title="按钮" type="primary" />',
        '  <see-button title="按钮" type="success" />',
        '</see-space>'
      ].join('\n')
    },
    {
      title: '垂直间距',
      code: [
        '<see-space direction="vertical" size="large">',
        '  <see-button title="按钮 A" />',
        '  <see-button title="按钮 B" />',
        '</see-space>'
      ].join('\n')
    },
    {
      title: '自动换行',
      code: [
        '<see-space wrap size="small">',
        '  <see-tag type="primary">标签1</see-tag>',
        '  <see-tag type="primary">标签2</see-tag>',
        '  <see-tag type="primary">标签3</see-tag>',
        '</see-space>'
      ].join('\n')
    }
  ]
}

export default meta
