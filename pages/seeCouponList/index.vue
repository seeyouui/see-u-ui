<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('couponList.demo.basic') }}</text>
      <see-coupon-list
        v-model="chosenId"
        :coupons="coupons"
        :disabled-coupons="disabledCoupons"
        :enabled-title="t('couponList.demo.enabled')"
        :disabled-title="t('couponList.demo.disabled')"
        :empty-text="t('couponList.demo.empty')"
        @on-change="onChange"
      />
    </view>
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { toast } from '@/uni_modules/see-u-ui'
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/couponList'
import type { CouponListItem } from '@/uni_modules/see-u-ui'

const { t } = useDemoI18n('navbar.seeCouponList', pageMessages)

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
    validDate: '2026.03.01 - 2026.06.30',
    type: 'warning',
    status: 'available'
  }
])

const disabledCoupons = ref<CouponListItem[]>([
  {
    id: 3,
    amount: 20,
    title: '新人券',
    reason: '未满足使用门槛',
    status: 'expired'
  }
])

const onChange = (item: CouponListItem | null) => {
  if (!item) {
    toast.show({ message: t('couponList.demo.toastClear') })
    return
  }
  toast.success(t('couponList.demo.toastChange') + (item.title || item.id))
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
  margin: 8rpx 24rpx 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
</style>
