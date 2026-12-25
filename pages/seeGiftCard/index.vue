<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('giftCard.demo.available') }}</text>
      <see-gift-card
        :title="t('giftCard.demo.title')"
        card-no="6228000012345678"
        :balance="200"
        :face-value="500"
        :expire-text="t('giftCard.demo.expire')"
        @on-use="last = 'use'"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('giftCard.demo.used') }}</text>
      <see-gift-card theme="blue" card-no="6228000011112222" :balance="0" status="used" />

      <text class="title">{{ t('giftCard.demo.expired') }}</text>
      <see-gift-card theme="dark" card-no="6228000087654321" :balance="50" status="expired" :is-masked="false" />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeGiftCard')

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
