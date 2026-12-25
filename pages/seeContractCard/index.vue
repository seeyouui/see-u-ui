<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('contractCard.demo.basic') }}</text>
      <see-contract-card
        name="软件服务合同"
        contract-no="HT202612250001"
        party="上海示例科技有限公司"
        start-date="2026-01-01"
        end-date="2026-12-31"
        :amount="12800"
        status="active"
        @on-action="onAction"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('contractCard.demo.states') }}</text>
      <see-contract-card name="采购框架协议" contract-no="HT202612250002" party="杭州示例贸易有限公司" :amount="5600.5" />
      <view class="gap" />
      <see-contract-card
        name="房屋租赁合同"
        contract-no="HT202612250003"
        party="张三"
        start-date="2027-01-01"
        end-date="2027-12-31"
        :amount="36000"
        :sign-progress="50"
        status="pending"
        @on-action="onAction"
      />
      <view class="gap" />
      <see-contract-card
        name="设备维保合同"
        contract-no="HT202512250004"
        party="北京示例设备有限公司"
        start-date="2025-01-01"
        end-date="2025-12-31"
        :amount="9800"
        status="expired"
      />
      <view class="gap" />
      <see-contract-card name="广告投放合同" contract-no="HT202512250005" party="深圳示例传媒有限公司" :amount="20000" status="terminated" />

      <text class="title">{{ t('contractCard.demo.disabled') }}</text>
      <see-contract-card name="保密协议" contract-no="HT202612250006" party="李四" status="active" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeContractCard')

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
