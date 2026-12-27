import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-list', {
  title: '列表',
  category: '数据组件',
  description: '基础数据列表容器，统一处理加载/空/错误/完成状态、上拉加载更多、分组与分割线，列表项通过 item 插槽渲染',
  examples: [
    [
      '基本使用',
      '<see-list :list="[\'苹果\', \'香蕉\', \'橙子\']">\n  <template #item="{ item }">\n    <view style="padding: 20rpx;">{{ item }}</view>\n  </template>\n</see-list>'
    ],
    [
      '加载更多与状态',
      '<see-list :list="list" :loading="loading" :finished="finished" :divided="true" @on-load-more="onLoadMore">\n  <template #item="{ item, index }">\n    <view style="padding: 20rpx;">{{ index }} - {{ item.title }}</view>\n  </template>\n</see-list>'
    ]
  ]
})
