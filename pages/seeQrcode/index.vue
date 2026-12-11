<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('qrcode.demo.basic') }}</text>
      <view class="demo-card">
        <see-qrcode :value="t('qrcode.demo.value')" @on-click="onClick" />
      </view>

      <text class="title">{{ t('qrcode.demo.color') }}</text>
      <view class="demo-card">
        <see-qrcode :value="t('qrcode.demo.value')" color="#3c9cff" :size="180" />
      </view>

      <text class="title">{{ t('qrcode.demo.level') }}</text>
      <view class="demo-card">
        <see-qrcode value="SeeYouUI" error-level="H" :size="160" />
      </view>

      <text class="title">{{ t('qrcode.demo.border') }}</text>
      <view class="demo-card">
        <see-qrcode :value="t('qrcode.demo.value')" is-bordered :size="140" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeQrcode')

const onClick = () => {
  console.log('qrcode click')
}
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
  display: flex;
  justify-content: center;
}
</style>
