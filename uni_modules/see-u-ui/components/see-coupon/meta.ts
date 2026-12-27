import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-coupon', {
  title: '优惠券',
  category: '业务组件',
  description: '优惠券卡片组件，支持满减/折扣两种券面、四种主题色、可用/已领/已用/过期状态与领取按钮',
  examples: [
    [
      '满减券',
      '<see-coupon :amount="10" unit="¥" condition="满 100 元可用" title="新人专享券" validDate="2026-12-31 到期" buttonText="立即领取" @on-button-click="onReceive" />'
    ],
    ['折扣券与状态', '<see-coupon discountText="8.5折" title="会员折扣券" type="warning" status="received" tag="限量" />']
  ]
})
