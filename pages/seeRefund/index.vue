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
import { useDemoI18n } from '@/locale-demo/runtime'
import pageMessages from '@/locale-demo/messages/refund'

const { t } = useDemoI18n('navbar.seeRefund', pageMessages)

const steps = computed(() => [
  { title: t('refund.demo.step1'), time: '12-18 10:00' },
  { title: t('refund.demo.step2'), time: '12-18 15:20' },
  { title: t('refund.demo.step3') }
])
</script>

<style lang="scss" scoped>
@import '../_demo.scss';

@include demo-page(12rpx, var(--see-bg-color-secondary, #f7f8fa));
</style>
