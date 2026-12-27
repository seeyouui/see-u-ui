<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('barcode.demo.basic') }}</text>
      <view class="card">
        <see-barcode :value="t('barcode.demo.valueBasic')" />
      </view>

      <text class="title">{{ t('barcode.demo.color') }}</text>
      <view class="card">
        <see-barcode :value="t('barcode.demo.valueColor')" color="#3c9cff" :height="100" :width="280" />
      </view>

      <text class="title">{{ t('barcode.demo.noText') }}</text>
      <view class="card">
        <see-barcode :value="t('barcode.demo.valueNoText')" :is-show-text="false" />
      </view>

      <text class="title">{{ t('barcode.demo.bordered') }}</text>
      <view class="card">
        <see-barcode :value="t('barcode.demo.valueBorder')" is-bordered />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/barcode'

const { t } = useDemoI18n('navbar.seeBarcode', pageMessages)
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 24rpx 80rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.card {
  display: flex;
  justify-content: center;
  padding: 24rpx;
  background: var(--see-bg-color, #fff);
  border-radius: 16rpx;
}
</style>
