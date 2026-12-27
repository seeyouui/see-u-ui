import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-coupon-cell', {
  title: '优惠券单元格',
  category: '业务组件',
  description: '结算页优惠券入口单元格。展示已选优惠或可用数量，点击可打开 CouponList；与 CouponList 的 coupons / chosenId 对齐。',
  examples: [
    ['未选中', '<see-coupon-cell :coupons="coupons" @on-click="openList" />'],
    ['已选中', '<see-coupon-cell :coupons="coupons" :chosen-id="1" currency="¥" @on-click="openList" />'],
    ['暂无可用', '<see-coupon-cell :coupons="[]" :editable="false" />']
  ]
})
