import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeInputTag',
  tag: 'see-input-tag',
  title: '标签输入框',
  titleEn: 'InputTag',
  category: '表单组件',
  description: '多标签输入框：支持回车/分隔符/失焦生成标签、退格移除、去重、数量上限与快捷推荐标签。',
  docUrl: '/components/input-tag/',
  related: ['SeeInput', 'SeeTag', 'SeeSelect', 'SeeForm'],
  examples: [
    {
      title: '基础标签输入',
      code: '<see-input-tag v-model="tags" placeholder="输入后回车或逗号添加" is-clearable />'
    },
    {
      title: '上限与快捷推荐',
      code: '<see-input-tag v-model="tags" :max="5" :suggestions="[\'Vue\', \'TypeScript\', \'uni-app\']" />'
    }
  ]
}

export default meta
