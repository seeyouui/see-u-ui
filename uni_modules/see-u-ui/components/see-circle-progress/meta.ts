import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeCircleProgress',
  tag: 'see-circle-progress',
  title: '环形进度条',
  titleEn: 'CircleProgress',
  category: '数据组件',
  description: '环形进度展示：状态色、自定义直径/环宽、起始方位、填充色与中心文案插槽，CSS 半环跨端实现。',
  docUrl: '/components/circle-progress/',
  examples: [
    {
      title: '基本使用',
      code: '<see-circle-progress :percentage="65" />'
    },
    {
      title: '起始方位与填充',
      code: '<see-circle-progress :percentage="60" start-position="right" fill-color="#ecf5ff" text-color="#2979ff" />'
    }
  ]
}

export default meta
