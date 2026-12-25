<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('insuranceCard.demo.basic') }}</text>
      <see-insurance-card
        policy-name="综合意外险"
        policy-no="P202612250001"
        insured="张三"
        start-date="2026-01-01"
        end-date="2026-12-31"
        :coverage="500000"
        :premium="128"
        :days-left="30"
        status="active"
        @on-action="onAction"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('insuranceCard.demo.states') }}</text>
      <see-insurance-card
        policy-name="百万医疗险"
        policy-no="P202612250002"
        insured="李四"
        start-date="2027-01-01"
        end-date="2027-12-31"
        :coverage="1000000"
        :premium="368"
        status="pending"
        @on-action="onAction"
      />
      <view class="gap" />
      <see-insurance-card
        policy-name="家财险"
        policy-no="P202512250003"
        insured="王五"
        start-date="2025-01-01"
        end-date="2025-12-31"
        :coverage="200000"
        :premium="99.5"
        status="expired"
        @on-action="onAction"
      />
      <view class="gap" />
      <see-insurance-card policy-name="旅行险" policy-no="P202512250004" insured="赵六" :premium="39" status="surrendered" />

      <text class="title">{{ t('insuranceCard.demo.disabled') }}</text>
      <see-insurance-card
        policy-name="车险"
        policy-no="P202612250005"
        insured="张三"
        :coverage="2000000"
        :premium="3200"
        :days-left="120"
        status="active"
        is-disabled
      />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeInsuranceCard')

const last = ref('')

const onAction = (status: string) => {
  last.value = 'action ' + status
}

const onCopy = (no: string) => {
  last.value = 'copy ' + no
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
