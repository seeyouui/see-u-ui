import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-filter', {
  title: '筛选',
  category: '业务组件',
  description: '底部弹出的多分组筛选面板：支持单选/多选、重置与确认，受控 modelValue，适合商品列表与搜索结果过滤。',
  examples: [
    ['基本使用', '<see-filter v-model:show="show" :groups="groups" v-model="values" @on-confirm="onConfirm" />'],
    [
      '多选分组。按 options 数组的顺序显示选项，根据 value 判断勾选状态。使用 getter 时请在一次渲染内返回稳定的值',
      '<see-filter :show="true" :groups="multiGroups" />'
    ],
    [
      '重置只清空草稿并触发 onReset。确认后更新 values 并触发 onConfirm，多选数组会保留当前选项以外的值',
      '<see-filter v-model:show="show" v-model="values" :groups="groups" @on-reset="onReset" @on-confirm="onConfirm" />'
    ]
  ]
})
