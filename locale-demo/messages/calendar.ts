import { defineMessages } from '@/uni_modules/see-u-ui/locale/defineMessages'

export default defineMessages({
  // Demo 页面
  'calendar.demo.single': ['基础用法（单选）', 'Single Select'],
  'calendar.demo.singleQuick': ['单选 · 选中即确认', 'Single · Confirm on Select'],
  'calendar.demo.multiple': ['多选模式', 'Multiple Select'],
  'calendar.demo.range': ['范围选择', 'Range Select'],
  'calendar.demo.rangeMax7': ['范围选择 · 限制最多 7 天', 'Range · Max 7 Days'],
  'calendar.demo.minMaxDate': ['最小最大日期', 'Min & Max Date'],
  'calendar.demo.mondayFirst': ['周一开始', 'Monday First'],
  'calendar.demo.formatter': ['自定义日期标记（formatter）', 'Custom Date Mark (formatter)'],
  'calendar.demo.readonly': ['只读模式', 'Readonly'],
  'calendar.demo.hideTitleMark': ['隐藏标题与水印', 'Hide Title & Mark'],
  'calendar.demo.customText': ['自定义标题与确认文字', 'Custom Title & Confirm Text'],
  'calendar.demo.selected': ['选中：', 'Selected: '],
  'calendar.demo.selectedDays': ['已选 ', 'Selected '],
  'calendar.demo.dayUnit': [' 天', ' day(s)'],
  'calendar.demo.rangeHint': ['仅允许：', 'Only allows: '],
  'calendar.demo.formatterHint': ['每月初一、十五加节日标记，周末标"休"', 'Mark 1st/15th as festivals, weekends as rest'],
  'calendar.demo.none': ['无', 'None'],
  'calendar.demo.unselected': ['未选择', 'Not selected'],
  'calendar.demo.waitingEnd': ['（等待选择结束日期）', ' (waiting for end date)'],
  'calendar.demo.subtitleRange': ['先点起始日期，再点结束日期', 'Select start date first, then end date'],
  'calendar.demo.titleRange': ['选择出行日期', 'Select Travel Dates'],
  'calendar.demo.titleMax7': ['最多 7 天', 'Max 7 Days'],
  'calendar.demo.titleLeave': ['选择请假日期', 'Select Leave Dates'],
  'calendar.demo.subtitleLeave': ['请假最少 1 天', 'Min 1 day leave'],
  'calendar.demo.confirmLeave': ['提交请假', 'Submit Leave'],
  'calendar.demo.confirmDisabledText': ['请选择起止日期', 'Please select start and end dates'],
  'calendar.demo.titleMultiple': ['多选日期', 'Select Multiple Dates'],
  'calendar.demo.topInfoFirst': ['初一', '1st'],
  'calendar.demo.topInfoFifteenth': ['十五', '15th'],
  'calendar.demo.bottomInfoRest': ['休', 'Off'],

  // Demo toast 消息
  'calendar.demo.confirmed': ['已确认：', 'Confirmed: '],
  'calendar.demo.rangeConfirmed': ['已确认范围', 'Range confirmed'],
  'calendar.demo.exceedMaxRange': ['超出最大可选范围', 'Exceeded max selectable range']
})
