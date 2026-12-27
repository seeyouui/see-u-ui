import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-check-list', {
  title: '可勾选列表',
  category: '表单组件',
  description: '基于单元格的可勾选列表：单选/多选、最大数量、禁用项、inset 分组；适合设置项与筛选条件。',
  examples: [
    ['多选', '<see-check-list v-model="checked" :options="options" />'],
    ['单选 + inset', '<see-check-list v-model="city" :multiple="false" is-inset title="城市" :options="cities" />'],
    [
      'H5 方向键跳过禁用项，按空格键切换勾选',
      '<see-check-list v-model="checked" title="水果" :options="[\n  { value: 1, title: \'苹果\' },\n  { value: 2, title: \'香蕉\', isDisabled: true },\n  { value: 3, title: \'橙子\' }\n]" />'
    ]
  ],
  related: ['SeeCell', 'SeeCellGroup', 'SeeCheckbox', 'SeeRadio']
})
