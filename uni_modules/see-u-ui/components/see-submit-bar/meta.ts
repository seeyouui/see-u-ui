import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-submit-bar', {
  title: '提交订单栏',
  category: '业务组件',
  description: '用于订单结算页底部的提交栏。展示合计金额、提示文案与提交按钮，支持禁用/加载、安全区与固定底部，可插槽扩展左侧内容。',
  examples: [
    ['基本使用', '<see-submit-bar :price="30.5" button-text="提交订单" @on-submit="onSubmit" />'],
    ['带提示', '<see-submit-bar :price="128" tip="你的收货地址不在配送范围内" button-text="结算" />']
  ]
})
