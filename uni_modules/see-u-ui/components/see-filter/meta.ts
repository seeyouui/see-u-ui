import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeFilter',
  tag: 'see-filter',
  title: '筛选',
  titleEn: 'Filter',
  category: '业务组件',
  description: '底部弹出的多分组筛选面板：支持单选/多选、重置与确认，受控 modelValue，适合商品列表与搜索结果过滤。',
  docUrl: '/components/filter/',
  examples: [
    {
      title: '基本使用',
      code: '<see-filter v-model:show="show" :groups="groups" v-model="values" @on-confirm="onConfirm" />'
    },
    {
      title: '多选分组',
      code: '<see-filter :show="true" :groups="multiGroups" />'
    }
  ]
}

export default meta
