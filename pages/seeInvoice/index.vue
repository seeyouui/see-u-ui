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
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/invoice'

const { t } = useDemoI18n('navbar.seeInvoice', pageMessages)

const clicks = ref(0)
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page(12rpx);
@include demo-hint;
</style>
