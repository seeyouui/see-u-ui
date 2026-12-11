<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('safeArea.demo.bottom') }}</text>
      <view class="demo-card">
        <see-safe-area position="bottom">
          <view class="block">{{ t('safeArea.demo.content') }}</view>
        </see-safe-area>
      </view>

      <text class="title">{{ t('safeArea.demo.top') }}</text>
      <view class="demo-card">
        <see-safe-area position="top">
          <view class="block">{{ t('safeArea.demo.content') }}</view>
        </see-safe-area>
      </view>

      <text class="title">{{ t('safeArea.demo.both') }}</text>
      <view class="demo-card">
        <see-safe-area position="top-bottom" offset="8px">
          <view class="block">{{ t('safeArea.demo.content') }}</view>
        </see-safe-area>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeSafeArea')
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
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
  overflow: hidden;
}
.block {
  padding: 24rpx;
  background: rgba(60, 156, 255, 0.12);
  color: var(--see-main-color, #323233);
  font-size: 28rpx;
}
</style>
