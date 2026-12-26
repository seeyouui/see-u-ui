<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('couponCell.demo.empty') }}</text>
      <see-coupon-cell :coupons="[]" :title="t('couponCell.demo.title')" />

      <text class="title">{{ t('couponCell.demo.available') }}</text>
      <see-coupon-cell :coupons="coupons" :title="t('couponCell.demo.title')" :count-text="t('couponCell.demo.countText')" @on-click="openList" />

      <text class="title">{{ t('couponCell.demo.selected') }}</text>
      <see-coupon-cell :coupons="coupons" :chosen-id="chosenId" :title="t('couponCell.demo.title')" currency="¥" @on-click="openList" />

      <text class="title">{{ t('couponCell.demo.readonly') }}</text>
      <see-coupon-cell :coupons="coupons" :chosen-id="chosenId" :title="t('couponCell.demo.title')" :editable="false" />

      <text class="title">{{ t('couponCell.demo.linked') }}</text>
      <see-coupon-cell
        :coupons="coupons"
        :chosen-id="chosenId"
        :title="t('couponCell.demo.title')"
        :count-text="t('couponCell.demo.countText')"
        @on-click="openList"
      />
    </view>

    <see-popup v-model:show="showList" position="bottom" :title="t('couponCell.demo.listTitle')" is-show-header is-show-close-btn>
      <view class="list-wrap">
        <see-coupon-list
          v-model="chosenId"
          :coupons="coupons"
          :disabled-coupons="disabledCoupons"
          :enabled-title="t('couponList.demo.enabled')"
          :disabled-title="t('couponList.demo.disabled')"
          :empty-text="t('couponList.demo.empty')"
          @on-change="onPick"
        />
      </view>
    </see-popup>
    <see-toast />
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n, toast } from '@/uni_modules/see-u-ui'
import type { CouponListItem } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeCouponCell')

const showList = ref(false)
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

const disabledCoupons = ref<CouponListItem[]>([
  {
    id: 3,
    amount: 20,
    title: '新人券',
    reason: '未满足使用门槛',
    status: 'expired'
  }
])

const openList = () => {
  showList.value = true
}

const onPick = (item: CouponListItem | null) => {
  showList.value = false
  if (!item) {
    toast.show({ message: t('couponList.demo.toastClear') })
    return
  }
  toast.success(t('couponCell.demo.toastPicked') + (item.title || String(item.id)))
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
.list-wrap {
  max-height: 70vh;
  overflow: auto;
  padding-bottom: 24rpx;
}
</style>
