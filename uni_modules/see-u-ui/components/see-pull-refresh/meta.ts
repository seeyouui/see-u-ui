import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

/** SeePullRefresh AI 元数据 */
const meta: ComponentMeta = {
  name: 'SeePullRefresh',
  tag: 'see-pull-refresh',
  title: '下拉刷新',
  titleEn: 'PullRefresh',
  category: '反馈组件',
  description:
    '下拉刷新容器。支持自定义文案/插槽、阻尼与触发距离、成功态提示，以及 v-model:refreshing / finish() 控制刷新结束。跨端触摸实现，可配合 scrollTop 在 scroll-view 内使用。',
  docUrl: '/components/pull-refresh/',
  examples: [
    {
      title: '基本使用',
      code: [
        '<see-pull-refresh v-model:refreshing="refreshing" @on-refresh="onRefresh">',
        '  <view v-for="item in list" :key="item">{{ item }}</view>',
        '</see-pull-refresh>'
      ].join('\n')
    },
    {
      title: '自定义文案',
      code: [
        '<see-pull-refresh',
        '  v-model:refreshing="refreshing"',
        '  pulling-text="用力拉"',
        '  loosing-text="松手刷新"',
        '  loading-text="刷新中"',
        '  success-text="刷新成功"',
        '  @on-refresh="onRefresh"',
        '/>'
      ].join('\n')
    }
  ]
}

export default meta
