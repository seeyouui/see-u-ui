import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeTimeline',
  tag: 'see-timeline',
  title: '时间轴',
  titleEn: 'Timeline',
  category: '数据组件',
  description: '垂直时间轴：展示事件节点、时间与内容，支持自定义节点色/图标、空心点与倒序，适合物流轨迹、审核记录与动态流。',
  docUrl: '/components/timeline/',
  examples: [
    {
      title: '基本使用',
      code: "<see-timeline :items=\"[{ title: '下单', time: '10:00', content: '已创建订单' }, { title: '发货', time: '12:00' }]\" />"
    },
    {
      title: '倒序',
      code: '<see-timeline :items="list" is-reverse />'
    }
  ]
}

export default meta
