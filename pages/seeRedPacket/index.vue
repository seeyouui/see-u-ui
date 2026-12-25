<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('redPacket.demo.basic') }}</text>
      <see-red-packet sender="SeeYouUI" expire-text="2026-12-31 前有效" @on-open="last = 'open'" @on-click="last = 'click'" />

      <text class="title">{{ t('redPacket.demo.opened') }}</text>
      <see-red-packet status="opened" :amount="8.88" theme="gold" sender="小明" />

      <text class="title">{{ t('redPacket.demo.states') }}</text>
      <see-red-packet status="expired" sender="活动中心" />
      <view class="gap" />
      <see-red-packet status="empty" sender="好友群" />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeRedPacket')

const last = ref('')
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.gap {
  height: 16rpx;
}
.hint {
  display: block;
  margin-top: 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
