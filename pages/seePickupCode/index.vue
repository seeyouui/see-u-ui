<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('pickupCode.demo.pending') }}</text>
      <see-pickup-code
        code="83651209"
        :store-name="t('pickupCode.demo.store')"
        :address="t('pickupCode.demo.address')"
        :expire-text="t('pickupCode.demo.expire')"
      />

      <text class="title">{{ t('pickupCode.demo.used') }}</text>
      <see-pickup-code code="520913" status="used" :group-size="3" :store-name="t('pickupCode.demo.store')" />

      <text class="title">{{ t('pickupCode.demo.expired') }}</text>
      <see-pickup-code code="1024 8877" status="expired" :tip="t('pickupCode.demo.expiredTip')" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seePickupCode')
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
</style>
