import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeDelivery',
  tag: 'see-delivery',
  title: '配送方式',
  titleEn: 'Delivery',
  category: '业务组件',
  description: '配送方式选择：以单选列表展示快递、同城配送、到店自提等方式，显示说明与运费（0 显示免运费），支持禁用单项或整体禁用。',
  docUrl: '/components/delivery/',
  related: ['SeeRadio', 'SeeOrderCard', 'SeeSubmitBar', 'SeeCartBar'],
  examples: [
    {
      title: '基础用法',
      code: '<see-delivery v-model="delivery" :options="options" @onChange="onChange" />'
    }
  ]
}

export default meta
