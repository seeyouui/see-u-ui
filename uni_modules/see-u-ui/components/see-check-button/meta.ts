import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeCheckButton',
  tag: 'see-check-button',
  title: '可选按钮组',
  titleEn: 'CheckButton',
  category: '表单组件',
  description: '单选/多选标签按钮组：适合筛选、快捷选项与表单标签选择，支持 max、block、round 与自定义选项插槽。',
  docUrl: '/components/check-button/',
  related: ['SeeCheckbox', 'SeeRadio', 'SeeTag', 'SeeSubsection'],
  examples: [
    {
      title: '单选按钮组',
      code: '<see-check-button v-model="value" :options="options" />'
    },
    {
      title: '多选上限',
      code: '<see-check-button v-model="values" :options="options" is-multiple :max="3" is-round />'
    }
  ]
}

export default meta
