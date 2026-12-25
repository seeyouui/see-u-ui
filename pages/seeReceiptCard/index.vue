<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('receiptCard.demo.basic') }}</text>
      <see-receipt-card
        merchant="See 咖啡"
        receipt-no="R20261225001"
        time-text="2026-12-25 12:30"
        :amount="36.5"
        :items="items"
        @on-action="onAction"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('receiptCard.demo.states') }}</text>
      <see-receipt-card
        merchant="See 书店"
        receipt-no="R20261225002"
        time-text="2026-12-25 15:10"
        :amount="58"
        :items="bookItems"
        status="pending"
        @on-action="onAction"
      />
      <view class="gap" />
      <see-receipt-card merchant="See 超市" receipt-no="R20261225003" :amount="12.8" status="void" />

      <text class="title">{{ t('receiptCard.demo.disabled') }}</text>
      <see-receipt-card merchant="See 咖啡" receipt-no="R20261225004" :amount="20" status="pending" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeReceiptCard')

const items = [
  { label: '拿铁', value: '¥22.00' },
  { label: '可颂', value: '¥14.50' }
]

const bookItems = [
  { label: '组件设计', value: '¥45.00' },
  { label: '书签', value: '¥13.00' }
]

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
