import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

/** SeeCircleProgress AI 元数据 */
const meta: ComponentMeta = {
  name: 'SeeCircleProgress',
  tag: 'see-circle-progress',
  title: '环形进度条',
  titleEn: 'CircleProgress',
  category: '数据组件',
  description: '环形进度条，用于任务完成度、仪表盘等场景。支持状态色、自定义直径/环宽、中心文案插槽，CSS 半环实现兼容 H5 / 小程序 / App。',
  docUrl: '/components/circle-progress/',
  examples: [
    {
      title: '基本使用',
      code: '<see-circle-progress :percentage="65" />'
    },
    {
      title: '状态色',
      code: [
        '<see-circle-progress :percentage="100" status="success" />',
        '<see-circle-progress :percentage="68" status="warning" />',
        '<see-circle-progress :percentage="42" status="error" />'
      ].join('\n')
    },
    {
      title: '自定义尺寸与颜色',
      code: '<see-circle-progress :percentage="80" size="200rpx" stroke-width="16rpx" active-color="#9c27b0" />'
    }
  ]
}

export default meta
