import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-radio', {
  title: '单选框',
  category: '表单组件',
  description: '单选框,通过 label 指定选项值,通常置于 see-radio-group 内实现单选,支持边框、选中色与尺寸',
  examples: [
    [
      '配合 radio-group 使用',
      '<see-radio-group v-model="selected">\n  <see-radio label="a">选项一</see-radio>\n  <see-radio label="b">选项二</see-radio>\n</see-radio-group>'
    ],
    [
      '独立使用数字选项值，delivery 绑定数字',
      '<see-radio v-model="delivery" :label="1">标准配送</see-radio>\n<see-radio v-model="delivery" :label="3">门店自提</see-radio>'
    ]
  ]
})
