<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('invoice.demo.empty') }}</text>
      <see-invoice @on-click="clicks++" />

      <text class="title">{{ t('invoice.demo.personal') }}</text>
      <see-invoice title="张三" is-default @on-click="clicks++" />

      <text class="title">{{ t('invoice.demo.company') }}</text>
      <see-invoice invoice-type="company" title="示例科技有限公司" @on-click="clicks++" />

      <text class="title">{{ t('invoice.demo.readonly') }}</text>
      <see-invoice invoice-type="company" title="示例科技有限公司" tax-no="91310000MA1XXXXX0X" :editable="false" />

      <text class="hint">{{ t('invoice.demo.clicked') }}: {{ clicks }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeInvoice')

const clicks = ref(0)
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page(12rpx);
@include demo-hint;
</style>
