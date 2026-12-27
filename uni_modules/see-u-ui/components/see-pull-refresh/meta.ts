import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-pull-refresh', {
  title: '下拉刷新',
  category: '反馈组件',
  description:
    '下拉刷新容器。支持自定义文案/插槽、阻尼与触发距离、成功态提示，以及 v-model:refreshing / finish() 控制刷新结束。跨端触摸实现，可配合 scrollTop 在 scroll-view 内使用。',
  examples: [
    [
      '基本使用',
      '<see-pull-refresh v-model:refreshing="refreshing" @on-refresh="onRefresh">\n  <view v-for="item in list" :key="item">{{ item }}</view>\n</see-pull-refresh>'
    ],
    [
      '自定义文案',
      '<see-pull-refresh\n  v-model:refreshing="refreshing"\n  pulling-text="用力拉"\n  loosing-text="松手刷新"\n  loading-text="刷新中"\n  success-text="刷新成功"\n  @on-refresh="onRefresh"\n/>'
    ]
  ]
})
