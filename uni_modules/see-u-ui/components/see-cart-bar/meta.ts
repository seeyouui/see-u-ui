import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeCartBar',
  tag: 'see-cart-bar',
  title: '购物车栏',
  titleEn: 'CartBar',
  category: '业务组件',
  description: '购物车底部栏：全选、合计金额、已选件数与结算按钮，编辑模式下切换为删除按钮，支持固定底部与安全区适配。',
  docUrl: '/components/cart-bar/',
  related: ['SeeSubmitBar', 'SeePayButton', 'SeeCheckbox', 'SeeNumberBox'],
  examples: [
    {
      title: '基础用法',
      code: '<see-cart-bar v-model:is-checked-all="all" :checked-count="2" :total-price="148.5" @onCheckout="onCheckout" />'
    },
    {
      title: '编辑模式',
      code: '<see-cart-bar is-edit :checked-count="1" @onDelete="onDelete" />'
    }
  ]
}

export default meta
