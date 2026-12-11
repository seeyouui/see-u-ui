import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeCouponList',
  tag: 'see-coupon-list',
  title: '优惠券列表',
  titleEn: 'CouponList',
  category: '业务组件',
  description: '优惠券列表。可用/不可用分组切换、选中、空状态，内嵌 SeeCoupon 卡片，适用于结算页选券。',
  docUrl: '/components/coupon-list/',
  examples: [
    {
      title: '基本使用',
      code: ['<see-coupon-list v-model="chosenId" :coupons="coupons" :disabled-coupons="disabledCoupons" @on-change="onChange" />'].join('\n')
    }
  ]
}

export default meta
