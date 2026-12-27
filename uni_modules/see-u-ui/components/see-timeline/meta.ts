import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-timeline', {
  title: '时间轴',
  category: '数据组件',
  description: '垂直时间轴：展示事件节点、时间与内容，支持自定义节点色/图标、空心点与倒序，适合物流轨迹、审核记录与动态流。',
  examples: [
    ['基本使用', "<see-timeline :items=\"[{ title: '下单', time: '10:00', content: '已创建订单' }, { title: '发货', time: '12:00' }]\" />"],
    ['倒序', '<see-timeline :items="list" is-reverse />']
  ]
})
