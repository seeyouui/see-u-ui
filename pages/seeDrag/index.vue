<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('drag.demo.basic') }}</text>
      <view class="demo-card">
        <text class="tip">{{ t('drag.demo.tip') }}</text>
      </view>

      <text class="title">{{ t('drag.demo.axis') }}</text>
      <view class="demo-card">
        <text class="tip">direction=x · isAttract</text>
      </view>

      <text class="title">{{ t('drag.demo.boundary') }}</text>
      <view class="demo-card">
        <text class="tip">boundary inset 80/16</text>
      </view>

      <see-drag :width="56" :height="56" :left="24" :top="220" @on-drag-end="onEnd">
        <view class="box box--primary">Drag</view>
      </see-drag>

      <see-drag direction="x" :is-attract="true" :width="56" :height="56" :left="24" :top="320">
        <view class="box box--success">X</view>
      </see-drag>

      <see-drag :boundary="{ top: 80, left: 16, right: 16, bottom: 80 }" :width="64" :height="64" :left="40" :top="420">
        <view class="box box--warning">Bound</view>
      </see-drag>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { DragOffset } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeDrag')

const onEnd = (offset: DragOffset) => {
  console.log('drag end', offset)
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
}
.tip {
  font-size: 24rpx;
  color: var(--see-tips-color);
}
.box {
  width: 112rpx;
  height: 112rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--see-dark-text, #fff);
  font-size: 24rpx;
  box-shadow: var(--see-fab-shadow, 0 8rpx 24rpx rgba(0, 0, 0, 0.18));
}
.box--primary {
  background: var(--see-primary, #3c9cff);
}
.box--success {
  background: var(--see-success, #5ac725);
}
.box--warning {
  background: var(--see-warning, #f9ae3d);
}
</style>
