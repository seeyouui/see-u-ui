import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeCheckList',
  tag: 'see-check-list',
  title: '可勾选列表',
  titleEn: 'CheckList',
  category: '表单组件',
  description: '基于单元格的可勾选列表：单选/多选、最大数量、禁用项、inset 分组；适合设置项与筛选条件。',
  docUrl: '/components/check-list/',
  related: ['SeeCell', 'SeeCellGroup', 'SeeCheckbox', 'SeeRadio'],
  examples: [
    {
      title: '多选',
      code: '<see-check-list v-model="checked" :options="options" />'
    },
    {
      title: '单选 + inset',
      code: '<see-check-list v-model="city" :multiple="false" is-inset title="城市" :options="cities" />'
    },
    {
      title: 'H5 方向键跳过禁用项，按空格键切换勾选',
      code: [
        '<see-check-list v-model="checked" title="水果" :options="[',
        "  { value: 1, title: '苹果' },",
        "  { value: 2, title: '香蕉', isDisabled: true },",
        "  { value: 3, title: '橙子' }",
        ']" />'
      ].join('\n')
    }
  ]
}

export default meta
