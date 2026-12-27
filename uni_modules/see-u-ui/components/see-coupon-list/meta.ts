import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-coupon-list', {
  title: '优惠券列表',
  category: '业务组件',
  description: '优惠券列表。可用/不可用分组切换、选中、空状态，内嵌 SeeCoupon 卡片，适用于结算页选券。',
  examples: [['基本使用', '<see-coupon-list v-model="chosenId" :coupons="coupons" :disabled-coupons="disabledCoupons" @on-change="onChange" />']]
})
