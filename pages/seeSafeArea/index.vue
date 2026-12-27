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
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/safeArea'

const { t } = useDemoI18n('navbar.seeSafeArea', pageMessages)
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page;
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
