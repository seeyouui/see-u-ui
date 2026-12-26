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
@import '../_demo.scss';

@include demo-card-list($with-gap: false);
</style>
