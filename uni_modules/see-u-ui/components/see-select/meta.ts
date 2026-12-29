import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-select', {
  title: '经典下拉框',
  category: '表单组件',
  description: '下拉选择器,支持单选/多选、搜索过滤、远程搜索、分组、清除及标签数限制,options 用 label/value 结构',
  examples: [
    ['基本使用', '<see-select v-model="value" :options="options" placeholder="请选择" @on-change="handleChange" />'],
    [
      '多选可搜索。按 list.includes(value) 判断勾选状态，原地替换响应式数组中的值也会更新勾选',
      '<see-select v-model="list" :options="options" is-multiple is-filterable is-clearable />'
    ],
    [
      '自定义选项字段。用 code 判断选中状态并写入绑定数组，用 title 展示、搜索和显示标签，缺少自定义字段时回退到 value 和 label',
      '<see-select v-model="codes" :options="cities" value-key="code" label-key="title" is-multiple is-filterable />'
    ],
    [
      '分组多选。groups 中的每组用 children 存放选项，ids 保存子选项的 value。折叠标签只限制显示数量',
      '<see-select v-model="ids" :options="groups" is-multiple :max-tag-count="2" />'
    ],
    [
      '折叠多选标签。显示前两项和剩余数量 +N，仍会读取全部已选值。选项键在一次渲染内应保持稳定',
      '<see-select v-model="ids" :options="options" is-multiple :max-tag-count="2" />'
    ],
    [
      '移除单个标签。点击可编辑标签上的 × 后，ids 更新为剩余值，onRemoveTag 收到移除的值',
      '<see-select v-model="ids" :options="options" is-multiple @on-remove-tag="onRemove" />'
    ]
  ]
})
