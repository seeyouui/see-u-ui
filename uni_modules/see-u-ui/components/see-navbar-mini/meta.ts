import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-navbar-mini', {
  title: '迷你导航栏',
  category: '导航组件',
  description: '迷你导航栏，轻量版标题栏，支持返回按钮、自定义高度与背景色,适用于子页面顶部导航',
  examples: [['基本使用', '<template>\n  <see-navbar-mini title="子页面标题" :is-show-back="true" @on-back="onBack" />\n</template>']]
})
