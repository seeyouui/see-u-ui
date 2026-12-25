<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('wallet.demo.basic') }}</text>
      <see-wallet
        :balance="12345.6"
        :frozen="200"
        :points="8600"
        @on-recharge="last = 'recharge'"
        @on-withdraw="last = 'withdraw'"
        @on-toggle-hidden="last = 'hidden:' + $event"
      />

      <text class="title">{{ t('wallet.demo.hidden') }}</text>
      <see-wallet theme="dark" :balance="520" :frozen="0" is-hidden />

      <text class="title">{{ t('wallet.demo.simple') }}</text>
      <see-wallet :balance="88" :is-rechargeable="false" :is-withdrawable="false" :is-hideable="false" />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeWallet')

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
