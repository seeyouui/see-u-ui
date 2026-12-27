import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-invoice', {
  title: '发票信息',
  category: '业务组件',
  description: '订单页发票信息卡片：未填写态与展示态，支持个人/企业抬头、税号、默认标记与缺税号提示。',
  examples: [
    ['未填写发票', '<see-invoice @onClick="onEdit" />'],
    ['企业抬头', '<see-invoice invoice-type="company" title="示例科技有限公司" tax-no="91310000MA1XXXXX0X" is-default />']
  ],
  related: ['SeeContactCard', 'SeeAddressList', 'SeePayButton', 'SeeSubmitBar']
})
