import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeePayMethod',
  tag: 'see-pay-method',
  title: '支付方式',
  titleEn: 'PayMethod',
  category: '业务组件',
  description: '支付方式选择：以单选列表展示各支付方式的图标、名称、说明与标签，支持禁用单项或整体禁用，常用于收银台与订单确认页。',
  docUrl: '/components/pay-method/',
  related: ['SeePayButton', 'SeeDelivery', 'SeeRadio', 'SeeSubmitBar'],
  examples: [
    {
      title: '基础用法',
      code: '<see-pay-method v-model="method" :options="options" @onChange="onChange" />'
    }
  ]
}

export default meta
