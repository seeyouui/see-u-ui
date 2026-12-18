<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('payButton.demo.basic') }}</text>
      <view class="preview">
        <see-pay-button :amount="128.5" :is-fixed="false" @on-submit="onPay" />
      </view>

      <text class="title">{{ t('payButton.demo.custom') }}</text>
      <view class="preview">
        <see-pay-button :amount="99" currency="$" button-text="确认付款" tip-text="含运费" :is-fixed="false" @on-submit="onPay" />
      </view>

      <text class="hint">{{ t('payButton.demo.last') }}: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seePayButton')

const last = ref('')
const onPay = (amount: string) => {
  last.value = amount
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
.preview {
  border: 1px solid var(--see-border-four-color);
  border-radius: 16rpx;
  overflow: hidden;
}
.hint {
  display: block;
  margin-top: 24rpx;
  font-size: 24rpx;
  color: var(--see-tips-color);
}
</style>
