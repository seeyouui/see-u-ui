import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-cart-bar', {
  title: '购物车栏',
  category: '业务组件',
  description: '购物车底部栏：全选、合计金额、已选件数与结算按钮，编辑模式下切换为删除按钮，支持固定底部与安全区适配。',
  examples: [
    ['基础用法', '<see-cart-bar v-model:is-checked-all="all" :checked-count="2" :total-price="148.5" @onCheckout="onCheckout" />'],
    ['编辑模式', '<see-cart-bar is-edit :checked-count="1" @onDelete="onDelete" />']
  ],
  related: ['SeeSubmitBar', 'SeePayButton', 'SeeCheckbox', 'SeeNumberBox']
})
