import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeSubmitBar',
  tag: 'see-submit-bar',
  title: '提交订单栏',
  titleEn: 'SubmitBar',
  category: '业务组件',
  description: '用于订单结算页底部的提交栏。展示合计金额、提示文案与提交按钮，支持禁用/加载、安全区与固定底部，可插槽扩展左侧内容。',
  docUrl: '/components/submit-bar/',
  examples: [
    {
      title: '基本使用',
      code: '<see-submit-bar :price="30.5" button-text="提交订单" @on-submit="onSubmit" />'
    },
    {
      title: '带提示',
      code: '<see-submit-bar :price="128" tip="你的收货地址不在配送范围内" button-text="结算" />'
    }
  ]
}

export default meta
