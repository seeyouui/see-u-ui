import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-picker', {
  title: '选择器',
  category: '表单组件',
  description: '滚轮选择器,支持单列、多列及联动三种模式,通过 columns 传选项,可自定义键名、toolbar 与可见项数',
  examples: [
    ['单列选择', '<see-picker v-model="value" :columns="columns" @on-confirm="handleConfirm" />'],
    ['联动选择', '<see-picker v-model="value" :columns="columns" is-cascade />']
  ]
})
