<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('result.demo.basic') }}</text>
      <view class="demo-card">
        <see-result
          status="success"
          :title="t('result.demo.payOk')"
          :description="t('result.demo.payDesc')"
          :primary-text="t('result.demo.viewOrder')"
          :secondary-text="t('result.demo.backHome')"
          @on-primary="onPrimary"
          @on-secondary="onSecondary"
        />
      </view>

      <text class="title">{{ t('result.demo.error') }}</text>
      <view class="demo-card">
        <see-result
          status="error"
          :title="t('result.demo.submitFail')"
          :primary-text="t('result.demo.retry')"
          :secondary-text="t('result.demo.back')"
        />
      </view>

      <text class="title">{{ t('result.demo.waiting') }}</text>
      <view class="demo-card">
        <see-result status="waiting" :title="t('result.demo.review')" :description="t('result.demo.reviewDesc')" />
      </view>

      <text class="title">{{ t('result.demo.custom') }}</text>
      <view class="demo-card">
        <see-result status="info" title="自定义插槽">
          <view class="extra-block">
            <text class="extra-text">订单号：SY20261212001</text>
          </view>
        </see-result>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
const { t } = useI18n()
useNavbarI18n('navbar.seeResult')

const onPrimary = () => console.log('primary')
const onSecondary = () => console.log('secondary')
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
.extra-block {
  padding: 16rpx 24rpx;
  background: var(--see-bg-color, #f7f8fa);
  border-radius: 12rpx;
}
.extra-text {
  font-size: 26rpx;
  color: var(--see-tips-color);
}
</style>
