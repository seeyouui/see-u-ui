import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-time-select', {
  title: '时间选择',
  category: '表单组件',
  description: '按固定步长生成可选时间点（如 09:00 / 09:30），底部弹层点选；适合预约、排班与营业时段选择，区别于滚轮 DatetimePicker。',
  examples: [
    ['基础用法', '<see-time-select v-model="time" start="09:00" end="18:00" :step="30" />'],
    ['限制可选范围', '<see-time-select v-model="time" start="08:00" end="22:00" :step="15" min-time="10:00" max-time="20:00" is-clearable />']
  ],
  related: ['SeeDatetimePicker', 'SeePicker', 'SeeSelect', 'SeeSubsection']
})
