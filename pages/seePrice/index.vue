<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('price.demo.basic') }}</text>
      <view class="demo-card">
        <see-price :price="12800" />
      </view>

      <text class="title">{{ t('price.demo.origin') }}</text>
      <view class="demo-card">
        <see-price :price="99.9" :origin-price="199" />
      </view>

      <text class="title">{{ t('price.demo.usd') }}</text>
      <view class="demo-card">
        <see-price :price="12.5" currency="$" size="large" />
      </view>

      <text class="title">{{ t('price.demo.sizes') }}</text>
      <view class="demo-card row">
        <see-price :price="9.9" size="mini" />
        <see-price :price="9.9" size="small" />
        <see-price :price="9.9" size="default" />
        <see-price :price="9.9" size="large" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seePrice')
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color);
}
.title {
  display: block;
  margin: 28rpx 0 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.demo-card {
  padding: 24rpx;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 24rpx;
  align-items: baseline;
}
</style>
