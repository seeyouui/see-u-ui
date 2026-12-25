<template>
  <see-config>
    <view class="page">
      <text class="title">{{ t('approvalCard.demo.basic') }}</text>
      <see-approval-card
        title="差旅费报销"
        approval-no="SP202612250001"
        applicant="张三"
        apply-time="2026-12-25 10:00"
        :amount="1280.5"
        reason="上海出差交通与住宿费用，含往返高铁票与两晚酒店住宿。"
        status="pending"
        @on-approve="last = 'approve'"
        @on-reject="last = 'reject'"
        @on-copy="onCopy"
        @on-click="last = 'click'"
      />

      <text class="title">{{ t('approvalCard.demo.states') }}</text>
      <see-approval-card
        title="采购申请"
        approval-no="SP202612250002"
        applicant="李四"
        apply-time="2026-12-24 15:30"
        :amount="5600"
        reason="采购办公设备"
        status="approved"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-approval-card
        title="请假申请"
        approval-no="SP202612250003"
        applicant="王五"
        apply-time="2026-12-23 09:10"
        reason="家中有事请假两天"
        status="rejected"
        @on-detail="onDetail"
      />
      <view class="gap" />
      <see-approval-card title="用章申请" approval-no="SP202612250004" applicant="赵六" status="withdrawn" @on-detail="onDetail" />

      <text class="title">{{ t('approvalCard.demo.disabled') }}</text>
      <see-approval-card title="付款申请" approval-no="SP202612250005" applicant="张三" :amount="9800" status="pending" is-disabled />

      <text class="hint">last: {{ last || '-' }}</text>
    </view>
  </see-config>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n, useNavbarI18n } from '@/uni_modules/see-u-ui'

const { t } = useI18n()
useNavbarI18n('navbar.seeApprovalCard')

const last = ref('')

const onDetail = (status: string) => {
  last.value = 'detail ' + status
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
