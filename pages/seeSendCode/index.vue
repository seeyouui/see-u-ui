<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('sendCode.demo.basic') }}</text>
      <view class="card card--row">
        <see-input v-model="mobile" placeholder="手机号" />
        <see-send-code :seconds="10" :before-send="validateMobile" @on-send="onSend" />
      </view>

      <text class="title">{{ t('sendCode.demo.button') }}</text>
      <view class="card">
        <see-send-code variant="button" :seconds="8" @on-send="onSend" />
      </view>

      <text class="title">{{ t('sendCode.demo.manual') }}</text>
      <view class="card card--row">
        <see-send-code ref="manualRef" :is-auto-start="false" :seconds="6" @on-send="onManualSend" />
        <see-button size="small" @click="manualRef?.reset()">Reset</see-button>
      </view>

      <text class="title">{{ t('sendCode.demo.disabled') }}</text>
      <view class="card">
        <see-send-code is-disabled />
      </view>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'
import type { SeeSendCodeExpose } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeSendCode')

const mobile = ref('13800138000')
const manualRef = ref<SeeSendCodeExpose | null>(null)

const validateMobile = () => /^1\d{10}$/.test(mobile.value)

const onSend = () => {
  console.log('send sms')
}

const onManualSend = () => {
  setTimeout(() => {
    manualRef.value?.start()
  }, 300)
}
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
.card--row {
  flex-direction: row;
  align-items: center;
}
</style>
