<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('pointsCard.demo.basic') }}</text>
      <see-points-card
        :points="12800"
        level-text="黄金会员"
        :expiring-points="300"
        expire-text="2026-12-31 到期"
        :next-level-points="20000"
        @on-redeem="onRedeem"
        @on-detail="last = 'detail'"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('pointsCard.demo.states') }}</text>
      <see-points-card :points="5600" level-text="白银会员" status="frozen" />
      <view class="gap" />
      <see-points-card :points="0" expire-text="2026-12-01 已过期" status="expired" />

      <text class="title">{{ t('pointsCard.demo.disabled') }}</text>
      <see-points-card :points="800" :next-level-points="1000" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seePointsCard')

const last = ref('')

const onRedeem = (points: number) => {
  last.value = 'redeem ' + points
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
