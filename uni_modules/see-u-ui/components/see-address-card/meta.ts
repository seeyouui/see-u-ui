import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-address-card', {
  title: '收货地址卡片',
  category: '业务组件',
  description: '收货地址卡片：展示收货人、手机号、详细地址、默认标签与自定义标签，支持右侧箭头、编辑按钮与未选择地址的空状态，常用于订单确认页。',
  examples: [
    ['基础用法', '<see-address-card name="张三" phone="138****0000" address="上海市黄浦区人民大道 1 号" is-default @onClick="onSelect" />'],
    ['空状态', '<see-address-card @onClick="onSelect" />']
  ],
  related: ['SeeAddressList', 'SeeAddressEdit', 'SeeOrderCard', 'SeeDelivery']
})
