<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('parkingCard.demo.basic') }}</text>
      <see-parking-card
        plate="粤B·12345"
        lot-name="万象城停车场"
        entry-time="2026-12-25 10:30"
        :duration="95"
        :fee="12"
        @on-action="onAction"
        @on-click="last = 'click'"
      />
      <view class="gap" />
      <see-parking-card
        plate="粤B·12345"
        lot-name="万象城停车场"
        entry-time="2026-12-25 10:30"
        :duration="150"
        :fee="18.5"
        status="unpaid"
        @on-action="onAction"
      />

      <text class="title">{{ t('parkingCard.demo.states') }}</text>
      <see-parking-card plate="沪A·88888" lot-name="虹桥天地停车场" :duration="60" :fee="8" status="paid" />
      <view class="gap" />
      <see-parking-card plate="京N·66666" lot-name="国贸商城停车场" :duration="45" :fee="0" status="finished" />

      <text class="title">{{ t('parkingCard.demo.disabled') }}</text>
      <see-parking-card plate="浙A·10086" lot-name="西湖银泰停车场" :duration="30" :fee="5" status="unpaid" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeParkingCard')

const last = ref('')

const onAction = (status: string) => {
  last.value = 'action ' + status
}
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
