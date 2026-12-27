import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-cell', {
  title: '单元格',
  category: '布局组件',
  description: '列表单元格组件，支持图标、标题、描述、右侧值、箭头，可设必填星号、跳转链接及点击反馈。',
  examples: [
    ['基本使用', '<see-cell title="标题" value="内容" />\n<see-cell title="标题" label="描述文字" value="带箭头" is-link />'],
    ['带图标与跳转', '<see-cell title="设置" icon="⚙" is-required to="/pages/setting/index" @on-click="handleClick" />']
  ]
})
