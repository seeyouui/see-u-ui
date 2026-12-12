import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeTimeSelect',
  tag: 'see-time-select',
  title: '时间选择',
  titleEn: 'TimeSelect',
  category: '表单组件',
  description: '按固定步长生成可选时间点（如 09:00 / 09:30），底部弹层点选；适合预约、排班与营业时段选择，区别于滚轮 DatetimePicker。',
  docUrl: '/components/time-select/',
  related: ['SeeDatetimePicker', 'SeePicker', 'SeeSelect', 'SeeSubsection'],
  examples: [
    {
      title: '基础用法',
      code: '<see-time-select v-model="time" start="09:00" end="18:00" :step="30" />'
    },
    {
      title: '限制可选范围',
      code: '<see-time-select v-model="time" start="08:00" end="22:00" :step="15" min-time="10:00" max-time="20:00" is-clearable />'
    }
  ]
}

export default meta
