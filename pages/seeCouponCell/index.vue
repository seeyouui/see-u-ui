<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('couponCell.demo.empty') }}</text>
      <see-coupon-cell :coupons="[]" :title="t('couponCell.demo.title')" />

      <text class="title">{{ t('couponCell.demo.available') }}</text>
      <see-coupon-cell :coupons="coupons" :title="t('couponCell.demo.title')" :count-text="t('couponCell.demo.countText')" @on-click="onOpen" />

      <text class="title">{{ t('couponCell.demo.selected') }}</text>
      <see-coupon-cell :coupons="coupons" :chosen-id="chosenId" :title="t('couponCell.demo.title')" currency="¥" @on-click="onOpen" />

      <text class="title">{{ t('couponCell.demo.readonly') }}</text>
      <see-coupon-cell :coupons="coupons" :chosen-id="chosenId" :title="t('couponCell.demo.title')" :editable="false" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n, toast } from '@/uni_modules/see-u-ui'
import type { CouponListItem } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeCouponCell')

const chosenId = ref<string | number>(1)

const coupons = ref<CouponListItem[]>([
  {
    id: 1,
    amount: 50,
    condition: '满 200 可用',
    title: '满减券',
    validDate: '2026.01.01 - 2026.12.31',
    status: 'available'
  },
  {
    id: 2,
    discountText: '8折',
    condition: '指定商品',
    title: '折扣券',
    type: 'warning',
    status: 'available'
  }
])

const onOpen = () => {
  toast.show({ message: t('couponCell.demo.toastOpen') })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 0 80rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
  box-sizing: border-box;
}
.title {
  display: block;
  margin: 24rpx 24rpx 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
</style>
