import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeDivider',
  tag: 'see-divider',
  title: '分割线',
  titleEn: 'Divider',
  category: '布局组件',
  description: '水平/垂直分割线，支持虚线、hairline、中间文案与左右对齐；纯线条场景可继续使用 SeeLine',
  docUrl: '/components/divider/',
  examples: [
    {
      title: '基本使用',
      code: '<see-divider content="文本" />'
    },
    {
      title: '虚线 + 左对齐文案',
      code: '<see-divider content="左侧" content-position="left" is-dashed />'
    },
    {
      title: '垂直分割',
      code: '<see-divider is-vertical />'
    }
  ]
}

export default meta
