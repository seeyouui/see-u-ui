<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('circleProgress.demo.basic') }}</text>
      <view class="demo-card demo-card--row">
        <see-circle-progress :percentage="35" />
        <see-circle-progress :percentage="65" />
        <see-circle-progress :percentage="100" />
      </view>

      <text class="title">{{ t('circleProgress.demo.status') }}</text>
      <view class="demo-card demo-card--row">
        <see-circle-progress :percentage="100" status="success" />
        <see-circle-progress :percentage="68" status="warning" />
        <see-circle-progress :percentage="42" status="error" />
      </view>

      <text class="title">{{ t('circleProgress.demo.custom') }}</text>
      <view class="demo-card demo-card--row">
        <see-circle-progress :percentage="80" size="200rpx" stroke-width="16rpx" active-color="#9c27b0" />
        <see-circle-progress :percentage="55" size="140rpx" stroke-width="8rpx" :show-text="false" />
      </view>

      <text class="title">{{ t('circleProgress.demo.start') }}</text>
      <view class="demo-card demo-card--row">
        <see-circle-progress :percentage="60" start-position="top" />
        <see-circle-progress :percentage="60" start-position="right" />
        <see-circle-progress :percentage="60" start-position="bottom" />
        <see-circle-progress :percentage="60" start-position="left" />
      </view>

      <text class="title">{{ t('circleProgress.demo.fill') }}</text>
      <view class="demo-card demo-card--row">
        <see-circle-progress :percentage="75" fill-color="#ecf5ff" text-color="#2979ff" text-size="32rpx" />
        <see-circle-progress :percentage="45" fill-color="#fdf6ec" text-color="#e6a23c" active-color="#e6a23c" />
      </view>

      <text class="title">{{ t('circleProgress.demo.reverse') }}</text>
      <view class="demo-card demo-card--row">
        <see-circle-progress :percentage="70" :clockwise="false" />
        <see-circle-progress :percentage="70" inactive />
      </view>

      <text class="title">{{ t('circleProgress.demo.slot') }}</text>
      <view class="demo-card demo-card--row">
        <see-circle-progress :percentage="72">
          <template #text="scope">
            <text class="custom-text">{{ scope.percentage }}</text>
            <text class="custom-sub">{{ t('circleProgress.demo.done') }}</text>
          </template>
        </see-circle-progress>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
const { t } = useI18n()
useNavbarI18n('navbar.seeCircleProgress')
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
.demo-card--row {
  display: flex;
  flex-wrap: wrap;
  gap: 32rpx;
  align-items: center;
  justify-content: space-around;
}
.custom-text {
  font-size: 36rpx;
  font-weight: 600;
  color: var(--see-text-color);
}
.custom-sub {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: var(--see-tips-color);
}
</style>
