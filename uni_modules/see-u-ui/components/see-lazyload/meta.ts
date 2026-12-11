import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeLazyload',
  tag: 'see-lazyload',
  title: '懒加载',
  titleEn: 'Lazyload',
  category: '布局组件',
  description: '通用懒加载容器：进入视口后再渲染默认插槽，支持预加载边距、占位高度、离开卸载与强制显示，适合长列表卡片、重型区块与首屏之外的内容。',
  docUrl: '/components/lazyload/',
  examples: [
    {
      title: '基本使用',
      code: '<see-lazyload height="200"><see-image src="https://example.com/a.jpg" /></see-lazyload>'
    },
    {
      title: '预加载 100px',
      code: '<see-lazyload :offset="100"><view>重型内容</view></see-lazyload>'
    },
    {
      title: '离开视口卸载',
      code: '<see-lazyload :unload="true" height="160"><view>可卸载区块</view></see-lazyload>'
    }
  ]
}

export default meta
