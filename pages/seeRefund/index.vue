<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('refund.demo.processing') }}</text>
      <see-refund
        status="processing"
        :description="t('refund.demo.descProcessing')"
        :amount="99"
        :reason="t('refund.demo.reason1')"
        refund-no="R20261218001"
        :steps="steps"
        :current="1"
      />

      <text class="title">{{ t('refund.demo.refunded') }}</text>
      <see-refund
        status="refunded"
        :description="t('refund.demo.descRefunded')"
        amount="49.5"
        :reason="t('refund.demo.reason2')"
        refund-no="R20261216003"
        :steps="steps"
      />

      <text class="title">{{ t('refund.demo.rejected') }}</text>
      <see-refund status="rejected" :description="t('refund.demo.descRejected')" :amount="20" refund-no="R20261210009" :is-copyable="false" />
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeRefund')

const steps = computed(() => [
  { title: t('refund.demo.step1'), time: '12-18 10:00' },
  { title: t('refund.demo.step2'), time: '12-18 15:20' },
  { title: t('refund.demo.step3') }
])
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
</style>
