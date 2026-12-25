<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('billCard.demo.basic') }}</text>
      <see-bill-card
        title="12 月电费账单"
        bill-no="BILL202612250001"
        period="2026-12-01 至 2026-12-31"
        :amount="236.5"
        due-date="2027-01-10"
        @on-action="onAction"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('billCard.demo.states') }}</text>
      <see-bill-card
        title="11 月水费账单"
        bill-no="BILL202611250002"
        period="2026-11-01 至 2026-11-30"
        :amount="58"
        due-date="2026-12-10"
        :overdue-days="15"
        status="overdue"
        @on-action="onAction"
      />
      <view class="gap" />
      <see-bill-card
        title="11 月燃气账单"
        bill-no="BILL202611250003"
        period="2026-11-01 至 2026-11-30"
        :amount="120.8"
        due-date="2026-12-10"
        status="paid"
      />
      <view class="gap" />
      <see-bill-card title="10 月宽带账单" bill-no="BILL202610250004" :amount="99" status="refunded" />

      <text class="title">{{ t('billCard.demo.disabled') }}</text>
      <see-bill-card title="12 月物业费账单" bill-no="BILL202612250005" :amount="320" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeBillCard')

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
