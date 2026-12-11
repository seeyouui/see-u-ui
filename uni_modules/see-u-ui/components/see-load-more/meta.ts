import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeLoadMore',
  tag: 'see-load-more',
  title: '加载更多',
  titleEn: 'LoadMore',
  category: '数据组件',
  description: '列表底部加载状态条，支持 more / loading / finished / error 四态、自定义文案与分割线，适合搭配自定义滚动列表使用。',
  docUrl: '/components/load-more/',
  examples: [
    {
      title: '基本使用',
      code: '<see-load-more :status="status" @on-load="onLoad" />'
    },
    {
      title: '分割线 + 完成态',
      code: '<see-load-more status="finished" is-line />'
    },
    {
      title: '失败重试',
      code: '<see-load-more status="error" @on-load="onRetry" />'
    }
  ]
}

export default meta
