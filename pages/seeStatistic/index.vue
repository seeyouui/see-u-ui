<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('statistic.demo.basic') }}</text>
      <view class="demo-card row">
        <see-statistic title="活跃用户" :value="112893" />
        <see-statistic title="新增用户" :value="9280" align="center" />
      </view>

      <text class="title">{{ t('statistic.demo.prefix') }}</text>
      <view class="demo-card">
        <see-statistic title="成交额" :value="268500.56" prefix="¥" :precision="2" suffix="元" />
      </view>

      <text class="title">{{ t('statistic.demo.trend') }}</text>
      <view class="demo-card row">
        <see-statistic title="访客" :value="8846" trend="up" trend-text="12.5%" description="较昨日" />
        <see-statistic title="跳出率" :value="32.8" :precision="1" suffix="%" trend="down" trend-text="3.2%" description="较上周" />
      </view>

      <text class="title">{{ t('statistic.demo.animate') }}</text>
      <view class="demo-card">
        <see-statistic title="累计订单" :value="156780" is-animate :duration="1500" />
      </view>

      <text class="title">{{ t('statistic.demo.sizes') }}</text>
      <view class="demo-card row">
        <see-statistic title="Small" :value="128" size="small" />
        <see-statistic title="Default" :value="128" size="default" />
        <see-statistic title="Large" :value="128" size="large" />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeStatistic')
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
  flex-wrap: wrap;
  gap: 48rpx;
  align-items: flex-start;
}
</style>
