import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-cascader', {
  title: '级联选择器',
  category: '表单组件',
  description:
    '级联选择器,逐级选择有层级关系的选项,v-model 绑定值路径数组,支持懒加载、可清空、自定义分隔符、叶子自动确认开关、自定义键名、toolbar 与标签页切换',
  examples: [
    ['基本使用', '<see-cascader v-model="value" :options="options" @on-confirm="handleConfirm" />'],
    ['可清空与自定义分隔符', '<see-cascader v-model="value" :options="options" is-clearable separator=" > " />'],
    ['懒加载子选项', '<see-cascader v-model="value" :options="options" is-lazy :lazy-load="loadChildren" />'],
    [
      '回显已选路径。给 path 赋新的路径数组，选择叶子后按确认再提交整条路径',
      '<see-cascader v-model="path" :options="regions" :is-close-on-select-leaf="false" @on-confirm="onConfirm" />'
    ]
  ]
})
