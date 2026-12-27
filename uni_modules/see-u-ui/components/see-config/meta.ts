import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-config', {
  title: 'config',
  category: '基础组件',
  description: '全局配置注入组件，作为应用根容器提供主题（明暗）、主题色 CSS 变量与全局骨架屏能力，内容通过默认插槽渲染',
  examples: [['根容器包裹', '<see-config>\n  <!-- 页面内容 -->\n  <slot></slot>\n</see-config>']]
})
