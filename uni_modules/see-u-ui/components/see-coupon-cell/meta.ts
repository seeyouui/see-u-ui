import type { ComponentMeta } from '../../utils/shared/ai-meta-types'

const meta: ComponentMeta = {
  name: 'SeeCouponCell',
  tag: 'see-coupon-cell',
  title: '优惠券单元格',
  titleEn: 'CouponCell',
  category: '业务组件',
  description: '结算页优惠券入口单元格。展示已选优惠或可用数量，点击可打开 CouponList；与 CouponList 的 coupons / chosenId 对齐。',
  docUrl: '/components/coupon-cell/',
  examples: [
    {
      title: '未选中',
      code: ['<see-coupon-cell :coupons="coupons" @on-click="openList" />'].join('\n')
    },
    {
      title: '已选中',
      code: ['<see-coupon-cell :coupons="coupons" :chosen-id="1" currency="¥" @on-click="openList" />'].join('\n')
    },
    {
      title: '暂无可用',
      code: ['<see-coupon-cell :coupons="[]" :editable="false" />'].join('\n')
    }
  ]
}

export default meta
