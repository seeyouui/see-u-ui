import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-safe-area', {
  title: '安全区',
  category: '布局组件',
  description:
    '页面安全区适配：按 top/bottom/left/right/all 自动填充 env(safe-area-inset-*)，可叠加 offset，适合底部操作条、顶部状态栏占位与全面屏边距。',
  examples: [
    ['底部安全区', '<see-safe-area position="bottom"><view>底部内容</view></see-safe-area>'],
    ['上下都适配', '<see-safe-area position="top-bottom"><view>页面主体</view></see-safe-area>']
  ]
})
