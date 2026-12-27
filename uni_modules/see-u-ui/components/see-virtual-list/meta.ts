import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-virtual-list', {
  title: '虚拟列表',
  category: '数据组件',
  description: '虚拟列表组件，仅渲染可视区域项以承载海量数据，支持固定/动态高度、横向滚动、缓冲区与触底加载',
  examples: [
    [
      '基本使用',
      '<see-virtual-list :list="list" :itemHeight="50" height="400px">\n  <template #item="{ item, index }">\n    <view style="padding: 12rpx 24rpx;">{{ index }}. {{ item }}</view>\n  </template>\n</see-virtual-list>'
    ],
    [
      '触底加载更多',
      '<see-virtual-list :list="list" :itemHeight="60" height="500px" :buffer="8" @on-scroll-to-lower="onLoadMore">\n  <template #item="{ item }">\n    <view style="padding: 20rpx;">{{ item.title }}</view>\n  </template>\n</see-virtual-list>'
    ]
  ]
})
