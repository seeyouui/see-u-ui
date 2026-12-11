<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('rollingText.demo.basic') }}</text>
      <view class="demo-card">
        <see-rolling-text :text="value" :start-text="0" :duration="1200" />
      </view>
      <see-button :title="t('rollingText.demo.replay')" type="primary" @click="replay" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeRollingText')

const value = ref(1234)
const replay = () => {
  value.value = value.value === 1234 ? 9876 : 1234
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color);
  box-sizing: border-box;
}
.title {
  display: block;
  margin: 28rpx 0 16rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.demo-card {
  padding: 48rpx 24rpx;
  margin-bottom: 24rpx;
  background: var(--see-bg-color-secondary, #fff);
  border-radius: 16rpx;
  display: flex;
  justify-content: center;
}
</style>
