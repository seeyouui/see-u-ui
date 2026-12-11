<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('lazyload.demo.basic') }}</text>
      <view class="demo-card">
        <see-lazyload height="120">
          <template #placeholder>
            <view class="ph">{{ t('lazyload.demo.placeholder') }}</view>
          </template>
          <view class="block">{{ t('lazyload.demo.loaded') }} A</view>
        </see-lazyload>
      </view>

      <text class="title">{{ t('lazyload.demo.offset') }}</text>
      <view class="demo-card">
        <see-lazyload :offset="80" height="120">
          <template #placeholder>
            <view class="ph">{{ t('lazyload.demo.placeholder') }}</view>
          </template>
          <view class="block block--alt">{{ t('lazyload.demo.loaded') }} B</view>
        </see-lazyload>
      </view>

      <text class="title">{{ t('lazyload.demo.unload') }}</text>
      <view class="demo-card">
        <see-lazyload :unload="true" height="120">
          <template #placeholder>
            <view class="ph">{{ t('lazyload.demo.placeholder') }}</view>
          </template>
          <view class="block">{{ t('lazyload.demo.loaded') }} C</view>
        </see-lazyload>
      </view>

      <text class="title">{{ t('lazyload.demo.disabled') }}</text>
      <view class="demo-card">
        <see-lazyload :disabled="true" height="80">
          <view class="block block--alt">{{ t('lazyload.demo.loaded') }} D</view>
        </see-lazyload>
      </view>

      <view class="spacer" />
      <text class="hint">scroll down</text>
      <view class="spacer" />

      <view class="demo-card">
        <see-lazyload height="160">
          <template #placeholder>
            <view class="ph tall">{{ t('lazyload.demo.placeholder') }}</view>
          </template>
          <view class="block tall">{{ t('lazyload.demo.loaded') }} E</view>
        </see-lazyload>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeLazyload')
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
  padding: 16rpx;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
}
.ph {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 120px;
  color: var(--see-tips-color);
  background: var(--see-bg-color, #f5f5f5);
  border-radius: 12rpx;
}
.block {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 120px;
  color: var(--see-dark-text, #fff);
  background: var(--see-primary, #3c9cff);
  border-radius: 12rpx;
  font-size: 28rpx;
}
.block--alt {
  background: var(--see-success, #5ac725);
}
.tall {
  height: 160px;
}
.spacer {
  height: 60vh;
}
.hint {
  display: block;
  text-align: center;
  color: var(--see-tips-color);
  font-size: 24rpx;
}
</style>
