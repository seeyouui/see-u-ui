import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-input-tag', {
  title: '标签输入框',
  category: '表单组件',
  description: '多标签输入框：支持回车/分隔符/失焦生成标签、退格移除、去重、数量上限与快捷推荐标签。',
  examples: [
    ['基础标签输入', '<see-input-tag v-model="tags" placeholder="输入后回车或逗号添加" is-clearable />'],
    ['上限与快捷推荐', '<see-input-tag v-model="tags" :max="5" :suggestions="[\'Vue\', \'TypeScript\', \'uni-app\']" />']
  ],
  related: ['SeeInput', 'SeeTag', 'SeeSelect', 'SeeForm']
})
