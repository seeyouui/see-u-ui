import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-pay-method', {
  title: '支付方式',
  category: '业务组件',
  description: '支付方式选择：以单选列表展示各支付方式的图标、名称、说明与标签，支持禁用单项或整体禁用，常用于收银台与订单确认页。',
  examples: [['基础用法', '<see-pay-method v-model="method" :options="options" @onChange="onChange" />']],
  related: ['SeePayButton', 'SeeDelivery', 'SeeRadio', 'SeeSubmitBar']
})
