import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-load-more', {
  title: '加载更多',
  category: '数据组件',
  description: '列表底部加载状态条，支持 more / loading / finished / error 四态、自定义文案与分割线，适合搭配自定义滚动列表使用。',
  examples: [
    ['基本使用', '<see-load-more :status="status" @on-load="onLoad" />'],
    ['分割线 + 完成态', '<see-load-more status="finished" is-line />'],
    ['失败重试', '<see-load-more status="error" @on-load="onRetry" />']
  ]
})
