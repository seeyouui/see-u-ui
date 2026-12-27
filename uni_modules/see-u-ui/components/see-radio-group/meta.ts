import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-radio-group', {
  docs: 'radio',
  title: '单选框',
  category: '表单组件',
  description: '单选框组容器,统一管理内部 see-radio 的单选状态,v-model 绑定选中值,支持整组禁用/只读、行内排列与选中色',
  examples: [
    [
      '基本使用',
      '<see-radio-group v-model="selected" @on-change="handleChange">\n  <see-radio label="a">选项一</see-radio>\n  <see-radio label="b">选项二</see-radio>\n</see-radio-group>'
    ],
    [
      'H5 方向键跳过禁用项并选中下一项',
      '<see-radio-group v-model="delivery">\n  <see-radio :label="1">标准配送</see-radio>\n  <see-radio :label="2" is-disabled>加急配送</see-radio>\n  <see-radio :label="3">门店自提</see-radio>\n</see-radio-group>'
    ]
  ]
})
