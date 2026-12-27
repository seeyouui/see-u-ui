import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-scroll-list', {
  title: '横向滚动列表',
  category: '布局组件',
  description: '横向滚动列表，基于数据数组渲染列表项，支持自定义项内容、项间距、滚动条及触底/触顶加载更多事件。',
  examples: [
    [
      '基本使用',
      "<see-scroll-list :list=\"['推荐', '热门', '关注', '科技', '财经']\">\n  <template #item=\"{ item }\">\n    <view>{{ item }}</view>\n  </template>\n</see-scroll-list>"
    ],
    [
      '加载更多',
      '<see-scroll-list :list="list" item-gap="30rpx" @on-scroll-to-lower="loadMore">\n  <template #item="{ item, index }">\n    <view>{{ index }} - {{ item }}</view>\n  </template>\n</see-scroll-list>'
    ]
  ]
})
