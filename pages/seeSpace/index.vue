<template>
  <see-config>
    <text class="title">{{ t('space.demo.basic') }}</text>
    <view class="demo-content">
      <see-space>
        <see-button :title="t('space.demo.btn')" />
        <see-button :title="t('space.demo.btn')" type="primary" />
        <see-button :title="t('space.demo.btn')" type="success" />
      </see-space>
    </view>

    <text class="title">{{ t('space.demo.vertical') }}</text>
    <view class="demo-content">
      <see-space direction="vertical">
        <see-button :title="t('space.demo.btn')" type="primary" />
        <see-button :title="t('space.demo.btn')" type="success" />
        <see-button :title="t('space.demo.btn')" type="warning" />
      </see-space>
    </view>

    <text class="title">{{ t('space.demo.size') }}</text>
    <view class="demo-content">
      <see-space size="small" style="margin-bottom: 24rpx">
        <see-tag type="primary">{{ t('space.demo.small') }}</see-tag>
        <see-tag type="success">{{ t('space.demo.small') }}</see-tag>
        <see-tag type="warning">{{ t('space.demo.small') }}</see-tag>
      </see-space>
      <see-space size="large" style="margin-bottom: 24rpx">
        <see-tag type="primary">{{ t('space.demo.large') }}</see-tag>
        <see-tag type="success">{{ t('space.demo.large') }}</see-tag>
        <see-tag type="warning">{{ t('space.demo.large') }}</see-tag>
      </see-space>
      <see-space :size="32">
        <see-tag type="primary">{{ t('space.demo.custom') }}</see-tag>
        <see-tag type="success">{{ t('space.demo.custom') }}</see-tag>
      </see-space>
    </view>

    <text class="title">{{ t('space.demo.wrap') }}</text>
    <view class="demo-content">
      <see-space wrap size="small">
        <see-tag v-for="n in 8" :key="n" type="primary">{{ t('space.demo.tag') + n }}</see-tag>
      </see-space>
    </view>

    <text class="title">{{ t('space.demo.fill') }}</text>
    <view class="demo-content">
      <see-space fill>
        <see-button :title="t('space.demo.btn')" type="primary" />
        <see-button :title="t('space.demo.btn')" type="success" />
      </see-space>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
const { t } = useI18n()
useNavbarI18n('navbar.seeSpace')
</script>

<style lang="scss" scoped>
.title {
  display: block;
  padding: 20rpx 30rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.demo-content {
  padding: 0 30rpx 30rpx;
}
</style>
