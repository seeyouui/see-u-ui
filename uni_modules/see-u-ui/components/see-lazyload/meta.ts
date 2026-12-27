import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-lazyload', {
  title: '懒加载',
  category: '布局组件',
  description: '通用懒加载容器：进入视口后再渲染默认插槽，支持预加载边距、占位高度、离开卸载与强制显示，适合长列表卡片、重型区块与首屏之外的内容。',
  examples: [
    ['基本使用', '<see-lazyload height="200"><see-image src="https://example.com/a.jpg" /></see-lazyload>'],
    ['预加载 100px', '<see-lazyload :offset="100"><view>重型内容</view></see-lazyload>'],
    ['离开视口卸载', '<see-lazyload :unload="true" height="160"><view>可卸载区块</view></see-lazyload>']
  ]
})
