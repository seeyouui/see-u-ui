import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-datetime-picker', {
  title: '日期选择器',
  category: '表单组件',
  description: '日期时间选择器,滚轮选择,支持 date/time/datetime/year-month/month-day 类型,可限定最小最大日期时间与秒显示',
  examples: [
    ['日期选择', '<see-datetime-picker v-model="value" type="date" @on-confirm="handleConfirm" />'],
    ['日期时间带范围', '<see-datetime-picker v-model="value" type="datetime" :min-date="minDate" :max-date="maxDate" />']
  ]
})
