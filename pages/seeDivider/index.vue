<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('divider.demo.basic') }}</text>
      <view class="demo-card">
        <see-divider />
        <see-divider content="文本" />
        <see-divider>
          <text class="slot">自定义插槽</text>
        </see-divider>
      </view>

      <text class="title">{{ t('divider.demo.position') }}</text>
      <view class="demo-card">
        <see-divider content="左侧" content-position="left" />
        <see-divider content="中间" content-position="center" />
        <see-divider content="右侧" content-position="right" />
      </view>

      <text class="title">{{ t('divider.demo.dashed') }}</text>
      <view class="demo-card">
        <see-divider content="虚线" is-dashed />
        <see-divider content="粗线" :is-hairline="false" line-color="var(--see-primary)" />
      </view>

      <text class="title">{{ t('divider.demo.vertical') }}</text>
      <view class="demo-card row">
        <text>左侧</text>
        <see-divider is-vertical />
        <text>中间</text>
        <see-divider is-vertical is-dashed />
        <text>右侧</text>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeDivider')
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
  align-items: center;
  gap: 8rpx;
}
.slot {
  color: var(--see-primary);
  font-size: 26rpx;
}
</style>
