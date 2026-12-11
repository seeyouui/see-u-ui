<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('loadMore.demo.states') }}</text>
      <view class="demo-card">
        <see-load-more status="more" />
        <see-load-more status="loading" />
        <see-load-more status="finished" />
        <see-load-more status="error" />
      </view>

      <text class="title">{{ t('loadMore.demo.line') }}</text>
      <view class="demo-card">
        <see-load-more status="finished" is-line />
      </view>

      <text class="title">{{ t('loadMore.demo.dot') }}</text>
      <view class="demo-card">
        <see-load-more status="finished" is-dot />
      </view>

      <text class="title">{{ t('loadMore.demo.custom') }}</text>
      <view class="demo-card">
        <see-load-more status="more" more-text="点我继续加载 ↓" color="var(--see-primary, #3c9cff)" />
      </view>

      <text class="title">{{ t('loadMore.demo.interactive') }}</text>
      <view class="demo-card">
        <see-load-more :status="status" @on-load="onLoad" />
        <text class="hint">{{ t('loadMore.demo.status') }}{{ status }}</text>
        <text class="tip">{{ t('loadMore.demo.tip') }}</text>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { LoadMoreStatus } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeLoadMore')

const status = ref<LoadMoreStatus>('more')

const onLoad = () => {
  if (status.value !== 'more' && status.value !== 'error') return
  const fromError = status.value === 'error'
  status.value = 'loading'
  setTimeout(() => {
    status.value = fromError ? 'finished' : 'finished'
    setTimeout(() => {
      status.value = fromError ? 'more' : 'error'
    }, 1400)
  }, 900)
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
  padding: 8rpx 0;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
  overflow: hidden;
}
.hint {
  display: block;
  padding: 16rpx 24rpx 0;
  font-size: 26rpx;
  color: var(--see-primary, #3c9cff);
}
.tip {
  display: block;
  padding: 8rpx 24rpx 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
