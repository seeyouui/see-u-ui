<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('memberCard.demo.gold') }}</text>
      <see-member-card
        :level="t('memberCard.demo.levelGold')"
        :name="t('memberCard.demo.name')"
        :points="2680"
        :growth="680"
        :next-growth="1000"
        :expire-text="t('memberCard.demo.expire')"
        @on-action="last = 'action'"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('memberCard.demo.dark') }}</text>
      <see-member-card
        theme="dark"
        :level="t('memberCard.demo.levelDark')"
        name="VIP 0001"
        :points="12000"
        :growth="1000"
        :next-growth="1000"
        :growth-text="t('memberCard.demo.maxGrowth')"
      />

      <text class="title">{{ t('memberCard.demo.primary') }}</text>
      <see-member-card theme="primary" :name="t('memberCard.demo.name')" :points="320" :is-action="false" />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeMemberCard')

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
.hint {
  display: block;
  margin-top: 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
