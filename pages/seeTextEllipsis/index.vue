<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('textEllipsis.demo.basic') }}</text>
      <view class="demo-card">
        <see-text-ellipsis
          :content="t('textEllipsis.demo.sample')"
          :expand-text="t('textEllipsis.demo.expand')"
          :collapse-text="t('textEllipsis.demo.collapse')"
        />
      </view>

      <text class="title">{{ t('textEllipsis.demo.rows') }}</text>
      <view class="demo-card">
        <see-text-ellipsis
          :rows="3"
          :content="t('textEllipsis.demo.sample')"
          :expand-text="t('textEllipsis.demo.expand')"
          :collapse-text="t('textEllipsis.demo.collapse')"
        />
      </view>

      <text class="title">{{ t('textEllipsis.demo.position') }}</text>
      <view class="demo-card">
        <text class="hint">{{ t('textEllipsis.demo.start') }}</text>
        <see-text-ellipsis position="start" :content="t('textEllipsis.demo.sample')" :is-expandable="false" />
        <text class="hint">{{ t('textEllipsis.demo.middle') }}</text>
        <see-text-ellipsis position="middle" :content="t('textEllipsis.demo.sample')" :is-expandable="false" />
        <text class="hint">{{ t('textEllipsis.demo.end') }}</text>
        <see-text-ellipsis position="end" :content="t('textEllipsis.demo.sample')" :is-expandable="false" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeTextEllipsis')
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
.hint {
  display: block;
  margin: 16rpx 0 8rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
