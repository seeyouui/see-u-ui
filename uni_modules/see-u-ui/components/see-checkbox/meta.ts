import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-checkbox', {
  title: '复选框',
  category: '表单组件',
  description: '复选框,可单独使用绑定布尔值,也可置于 see-checkbox-group 内多选,支持半选、边框、选中色与尺寸',
  examples: [
    ['单独使用', '<see-checkbox v-model="checked">同意协议</see-checkbox>'],
    [
      '配合 checkbox-group 多选',
      '<see-checkbox-group v-model="list">\n  <see-checkbox label="a">选项A</see-checkbox>\n  <see-checkbox label="b">选项B</see-checkbox>\n</see-checkbox-group>'
    ],
    [
      '半选状态。全选框监听 onChange，通过组件引用更新复选框组',
      '<see-checkbox :model-value="all" :is-indeterminate="partial" @on-change="toggleAll">全选</see-checkbox>'
    ]
  ],
  related: ['see-checkbox-group']
})
