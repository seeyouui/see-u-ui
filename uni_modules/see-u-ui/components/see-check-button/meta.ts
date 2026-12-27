import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-check-button', {
  title: '可选按钮组',
  category: '表单组件',
  description: '单选/多选标签按钮组：适合筛选、快捷选项与表单标签选择，支持 max、block、round 与自定义选项插槽。',
  examples: [
    ['单选按钮组', '<see-check-button v-model="value" :options="options" />'],
    ['多选上限', '<see-check-button v-model="values" :options="options" is-multiple :max="3" is-round />']
  ],
  related: ['SeeCheckbox', 'SeeRadio', 'SeeTag', 'SeeSubsection']
})
