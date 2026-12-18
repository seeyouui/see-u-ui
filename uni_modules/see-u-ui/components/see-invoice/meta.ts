import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeInvoice',
  tag: 'see-invoice',
  title: '发票信息',
  titleEn: 'Invoice',
  category: '业务组件',
  description: '订单页发票信息卡片：未填写态与展示态，支持个人/企业抬头、税号、默认标记与缺税号提示。',
  docUrl: '/components/invoice/',
  related: ['SeeContactCard', 'SeeAddressList', 'SeePayButton', 'SeeSubmitBar'],
  examples: [
    {
      title: '未填写发票',
      code: '<see-invoice @onClick="onEdit" />'
    },
    {
      title: '企业抬头',
      code: '<see-invoice invoice-type="company" title="示例科技有限公司" tax-no="91310000MA1XXXXX0X" is-default />'
    }
  ]
}

export default meta
