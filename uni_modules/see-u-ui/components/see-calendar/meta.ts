import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-calendar', {
  title: '日历',
  category: '表单组件',
  description: '日历,支持单选/多选/范围三种选择模式,可设最小最大日期、自定义格子文案、月份水印及底部确认按钮',
  examples: [
    ['单选日期', '<see-calendar v-model="date" mode="single" @on-confirm="handleConfirm" />'],
    ['范围选择', '<see-calendar v-model="range" mode="range" :max-range="7" is-show-confirm />'],
    ['多选。days 为 Date 数组，同一本地自然日只标记一次', '<see-calendar v-model="days" mode="multiple" @on-confirm="handleConfirm" />']
  ]
})
