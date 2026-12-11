import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeFixedNav',
  tag: 'see-fixed-nav',
  title: '悬浮导航',
  titleEn: 'FixedNav',
  category: '导航组件',
  description: '贴边悬浮导航：展开收起导航项列表，支持左右贴边、遮罩、自定义按钮/列表插槽，适合商品详情快捷入口与运营悬浮菜单。',
  docUrl: '/components/fixed-nav/',
  examples: [
    {
      title: '基本使用',
      code: '<see-fixed-nav v-model:show="show" :list="list" @on-select="onSelect" />'
    },
    {
      title: '左侧贴边',
      code: '<see-fixed-nav v-model:show="show" position="left" :list="list" />'
    },
    {
      title: '无遮罩',
      code: '<see-fixed-nav v-model:show="show" :list="list" :is-overlay="false" />'
    }
  ]
}

export default meta
