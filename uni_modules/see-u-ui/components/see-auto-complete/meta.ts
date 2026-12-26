import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeAutoComplete',
  tag: 'see-auto-complete',
  title: '自动补全',
  titleEn: 'AutoComplete',
  category: '表单组件',
  description: '自动补全输入框：支持静态过滤与异步防抖联想、匹配片段高亮、H5 键盘导航、自定义选项插槽与全端兼容。',
  docUrl: '/components/auto-complete/',
  related: ['SeeInput', 'SeeSearch', 'SeeSelect', 'SeeInputTag'],
  examples: [
    {
      title: '静态候选筛选',
      code: '<see-auto-complete v-model="keyword" :options="options" is-clearable />'
    },
    {
      title: '异步防抖联想',
      code: '<see-auto-complete v-model="keyword" :fetch-suggestions="fetchRemote" :debounce="200" />'
    },
    {
      title: '大列表按原顺序显示前 10 个匹配项',
      code: '<see-auto-complete v-model="keyword" :options="options" :max-suggestions="10" />'
    }
  ]
}

export default meta
