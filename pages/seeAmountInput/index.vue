<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('amountInput.demo.basic') }}</text>
      <view class="card">
        <see-amount-input v-model="amount1" is-clearable />
        <text class="hint">{{ t('amountInput.demo.value') }}: {{ amount1 || '-' }}</text>
      </view>

      <text class="title">{{ t('amountInput.demo.max') }}</text>
      <view class="card">
        <see-amount-input v-model="amount2" currency="$" :max="99.99" :decimals="2" />
        <text class="hint">{{ t('amountInput.demo.value') }}: {{ amount2 || '-' }}</text>
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeAmountInput')

const amount1 = ref('12.5')
const amount2 = ref('')
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: var(--see-bg-color);
}
.title {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 28rpx;
  color: var(--see-tips-color);
}
.card {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 24rpx;
  border: 1px solid var(--see-border-four-color);
  border-radius: 16rpx;
  background: var(--see-bg-color-secondary, #f7f8fa);
}
.hint {
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
